from fastapi import FastAPI, HTTPException, status, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr, Field, validator
from typing import List, Optional, Union
from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
import motor.motor_asyncio
from bson import ObjectId
import os
from dotenv import load_dotenv
from pymongo import ASCENDING, TEXT
import uuid
from groq import Groq

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="AI Student Assistant API",
    description="Backend API for AI Student Assistant Platform",
    version="2.1.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB configuration
MONGO_URL = os.getenv("MONGO_URL")
DB_NAME = os.getenv("DB_NAME")

# Initialize MongoDB client
client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

# Collections
students_collection = db.students
teachers_collection = db.teachers
chat_history_collection = db.chat_history

# Security configuration
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

# Pydantic Models
class Marks(BaseModel):
    subject: str
    marks: float = Field(ge=0, le=100)
    remarks: Optional[str] = None
    entered_by: Optional[str] = None
    entered_at: Optional[datetime] = None

class StudentBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    roll_no: str = Field(..., min_length=3, max_length=20)
    branch: str
    current_sem: int = Field(ge=1, le=8)
    
    @validator('email')
    def validate_email_domain(cls, v):
        allowed_domains = ('.edu', '.ac.in', '.edu.in', '.gmail.com')
        if not v.endswith(allowed_domains):
            raise ValueError('Email must be educational or Gmail')
        return v.lower()

class MarksCreate(BaseModel):
    subject: str
    marks: float = Field(ge=0, le=100)
    remarks: Optional[str] = None
    semester: int = Field(ge=1, le=8)

class MarksResponse(Marks):
    entered_by: str
    entered_at: datetime
    semester: int
    
    class Config:
        populate_by_name = True

class StudentDashboardResponse(BaseModel):
    id: str = Field(..., alias="_id")
    name: str
    email: str
    roll_no: str
    branch: str
    current_sem: int
    marks: List[MarksResponse]
    student_history: dict[str, List[MarksResponse]] = {}
    student_cgpa: List[float]
    overall_cgpa: Optional[float] = None
    created_at: datetime
    
    class Config:
        populate_by_name = True

class TeacherDashboardResponse(BaseModel):
    id: str = Field(..., alias="_id")
    name: str
    email: str
    subjects: List[str]
    created_at: datetime
    total_students: Optional[int] = 0
    
    class Config:
        populate_by_name = True

class StudentListResponse(BaseModel):
    id: str = Field(..., alias="_id")
    name: str
    email: str
    roll_no: str
    branch: str
    current_sem: int
    
    class Config:
        populate_by_name = True

# Add these utility functions
def calculate_cgpa(marks_list):
    if not marks_list:
        return 0.0

    total_marks = sum(mark["marks"] for mark in marks_list)
    total_subjects = len(marks_list)

    percentage = total_marks / total_subjects
    return round(percentage / 9.5, 2)


def calculate_semester_cgpa(marks_list: List[Marks]) -> float:
    """Calculate CGPA for a semester"""
    if not marks_list:
        return 0.0
    
    total_marks = sum(mark.marks for mark in marks_list)
    return round(total_marks / len(marks_list), 2)

# Add these routes after the existing ones in main.py

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
groq_client = Groq(api_key=GROQ_API_KEY)


from fastapi.security import OAuth2PasswordBearer

# Add this after SECRET_KEY configuration
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

class TokenData(BaseModel):
    email: Optional[str] = None
    user_type: Optional[str] = None

# Add this function before your routes
async def get_current_user(token: str = Depends(oauth2_scheme)):
    """
    Get current user from JWT token
    Validates JWT token and returns user data
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        # Decode JWT token
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")  # sub is the email
        user_type: str = payload.get("user_type")  # user_type from token
        
        if email is None or user_type is None:
            raise credentials_exception
        
        token_data = TokenData(email=email, user_type=user_type)
        
    except JWTError as e:
        print(f"JWT Error: {e}")
        raise credentials_exception
    
    try:
        # Fetch user from appropriate collection based on user_type
        if user_type == "student":
            user = await students_collection.find_one({"email": token_data.email})
            if user:
                user["_id"] = str(user["_id"])
                user["user_type"] = "student"
        elif user_type == "teacher":
            user = await teachers_collection.find_one({"email": token_data.email})
            if user:
                user["_id"] = str(user["_id"])
                user["user_type"] = "teacher"
        else:
            raise credentials_exception
        
        if user is None:
            raise credentials_exception
        
        # Check if user is active
        if not user.get("is_active", True):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User account is deactivated"
            )
        
        return user
        
    except Exception as e:
        print(f"Database error in get_current_user: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error fetching user data"
        )

@app.post("/ask/ai/{student_id}")
async def ask_ai_student(
    student_id: str,
    message: dict,
    current_user: dict = Depends(get_current_user)
):
    """
    AI personalized assistant for student
    Uses student academic data + question
    """

    try:

        # ---------- AUTHORIZATION ----------
        if current_user.get("user_type") != "student":
            raise HTTPException(status_code=403, detail="Students only")

        if current_user.get("_id") != student_id:
            raise HTTPException(status_code=403, detail="Unauthorized access")

        user_question = message.get("question")

        if not user_question:
            raise HTTPException(status_code=400, detail="Question required")

        # ---------- FETCH STUDENT DATA ----------
        student = await students_collection.find_one({"_id": ObjectId(student_id)})

        if not student:
            raise HTTPException(status_code=404, detail="Student not found")

        # ---------- PREPARE MARK DATA ----------
        all_marks = list(student.get("marks", []))

        student_history = student.get("student_history", {})

        if isinstance(student_history, dict):
            for marks in student_history.values():
                all_marks.extend(marks)

        elif isinstance(student_history, list):
            for marks in student_history:
                all_marks.extend(marks)

        overall_cgpa = calculate_cgpa(all_marks) if all_marks else 0.0

        # ---------- BUILD PROMPT ----------
        prompt = f"""
You are an academic AI assistant helping a student.

Student Details:
Name: {student['name']}
Branch: {student['branch']}
Semester: {student['current_sem']}
CGPA: {overall_cgpa}

Marks:
{all_marks}

Student Question:
{user_question}

Provide personalized academic advice.
"""

        # ---------- CALL GROQ ----------
        completion = groq_client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7
        )

        ai_reply = completion.choices[0].message.content

        # ---------- SAVE CHAT ----------
        chat_doc = {
            "user_id": student_id,
            "user_message": user_question,
            "ai_response": ai_reply,
            "created_at": datetime.utcnow()
        }

        await chat_history_collection.insert_one(chat_doc)

        # ---------- RETURN RESPONSE ----------
        return {
            "question": user_question,
            "answer": ai_reply
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI Error: {str(e)}")


# Student Routes
@app.get("/get/student-data", response_model=StudentDashboardResponse)
async def get_student_data(current_user: dict = Depends(get_current_user)):
    """
    Get complete student data for dashboard
    Requires student authentication
    """
    if current_user.get("user_type") != "student":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Students only."
        )
    
    student_id = current_user.get("_id")
    
    try:
        # Get student data
        student = await students_collection.find_one({"_id": ObjectId(student_id)})
        
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Student not found"
            )
        
        # Convert ObjectId to string
        student["_id"] = str(student["_id"])
        
        # Calculate overall CGPA if not present
        if not student.get("student_cgpa"):
            student["student_cgpa"] = []
        
        # Calculate current semester marks
        current_marks = student.get("marks", [])
        
        # Calculate overall CGPA from history
        all_marks = []
        for sem_marks in student.get("student_history", {}).values():
            all_marks.extend(sem_marks)
        
        if current_marks:
            all_marks.extend(current_marks)
        
        overall_cgpa = calculate_cgpa(all_marks) if all_marks else 0.0
        
        # Prepare response
        response = {
            **student,
            "overall_cgpa": overall_cgpa
        }
        
        return response
    
    except Exception as e:
        print("Error: ", e)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching student data: {str(e)}"
        )

@app.get("/get/students", response_model=List[StudentListResponse])
async def get_all_students(
    current_user: dict = Depends(get_current_user),
    branch: Optional[str] = None,
    semester: Optional[int] = None
):
    """
    Get list of all students (for teachers)
    Can filter by branch and semester
    """
    if current_user.get("user_type") != "teacher":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Teachers only."
        )
    
    try:
        # Build query
        query = {}
        if branch:
            query["branch"] = branch
        if semester:
            query["current_sem"] = semester
        
        # Get students
        students = await students_collection.find(query).to_list(length=100)
        
        # Convert ObjectIds to strings
        for student in students:
            student["_id"] = str(student["_id"])
        
        return students
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching students: {str(e)}"
        )

# Teacher Routes
@app.get("/get/teacher-data", response_model=TeacherDashboardResponse)
async def get_teacher_data(current_user: dict = Depends(get_current_user)):
    """
    Get complete teacher data for dashboard
    Requires teacher authentication
    """
    if current_user.get("user_type") != "teacher":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Teachers only."
        )
    
    teacher_id = current_user.get("_id")
    
    try:
        # Get teacher data
        teacher = await teachers_collection.find_one({"_id": ObjectId(teacher_id)})
        
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher not found"
            )
        
        # Count total students (optional, can be removed if performance is concern)
        total_students = await students_collection.count_documents({})
        
        # Convert ObjectId to string
        teacher["_id"] = str(teacher["_id"])
        
        # Add total students to response
        response = {
            **teacher,
            "total_students": total_students
        }
        
        return response
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching teacher data: {str(e)}"
        )

# Marks Management Routes
@app.post("/enter/marks/{student_id}")
async def enter_marks(
    student_id: str,
    marks_data: MarksCreate,
    current_user: dict = Depends(get_current_user)
):
    """
    Enter marks for a student
    Requires teacher authentication
    """
    if current_user.get("user_type") != "teacher":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Teachers only."
        )
    
    try:
        # Check if student exists
        student = await students_collection.find_one({"_id": ObjectId(student_id)})
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Student not found"
            )
        
        # Prepare marks document
        marks_doc = {
            "subject": marks_data.subject,
            "marks": marks_data.marks,
            "remarks": marks_data.remarks,
            "semester": marks_data.semester,
            "entered_by": current_user["_id"],
            "entered_at": datetime.utcnow()
        }
        
        # Check if marks already exist for this subject in current semester
        existing_marks = await students_collection.find_one({
            "_id": ObjectId(student_id),
            "marks": {
                "$elemMatch": {
                    "subject": marks_data.subject,
                    "semester": marks_data.semester
                }
            }
        })
        
        if existing_marks:
            # Update existing marks
            await students_collection.update_one(
                {
                    "_id": ObjectId(student_id),
                    "marks.subject": marks_data.subject,
                    "marks.semester": marks_data.semester
                },
                {
                    "$set": {
                        "marks.$.marks": marks_data.marks,
                        "marks.$.remarks": marks_data.remarks,
                        "marks.$.entered_by": current_user["_id"],
                        "marks.$.entered_at": datetime.utcnow()
                    }
                }
            )
            operation = "updated"
        else:
            # Add new marks
            await students_collection.update_one(
                {"_id": ObjectId(student_id)},
                {"$push": {"marks": marks_doc}}
            )
            operation = "added"
        
        # Archive marks to history if semester is completed
        if marks_data.semester < student["current_sem"]:
            # Move marks from current marks to history
            await students_collection.update_one(
                {"_id": ObjectId(student_id)},
                {
                    "$pull": {
                        "marks": {
                            "subject": marks_data.subject,
                            "semester": marks_data.semester
                        }
                    }
                }
            )
            
            # Add to history
            history_doc = marks_doc.copy()
            await students_collection.update_one(
                {"_id": ObjectId(student_id)},
                {
                  "$push": {
                        f"student_history.{str(marks_data.semester)}": history_doc
                        }

                }
            )
            
            # Calculate and update semester CGPA
            sem_marks = await students_collection.find_one(
                {"_id": ObjectId(student_id)},
                {"student_history": 1}
            )
            
            if sem_marks and marks_data.semester in sem_marks.get("student_history", {}):
                semester_cgpa = calculate_semester_cgpa(
                    sem_marks["student_history"][marks_data.semester]
                )
                
                # Update CGPA array
                await students_collection.update_one(
                    {"_id": ObjectId(student_id)},
                    {
                        "$push": {
                            "student_cgpa": {
                                "semester": marks_data.semester,
                                "cgpa": semester_cgpa
                            }
                        }
                    }
                )
        
        return {
            "message": f"Marks {operation} successfully",
            "student_id": student_id,
            "subject": marks_data.subject,
            "marks": marks_data.marks,
            "semester": marks_data.semester,
            "entered_by": current_user["name"]
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error entering marks: {str(e)}"
        )

@app.get("/get/marks/{student_id}", response_model=dict)
async def get_student_marks(
    student_id: str,
    semester: Optional[int] = Query(None, ge=1, le=8),
    current_user: dict = Depends(get_current_user)
):

    try:
        student = await students_collection.find_one({"_id": ObjectId(student_id)})

        if not student:
            raise HTTPException(status_code=404, detail="Student not found")

        # Authorization
        if current_user.get("user_type") == "student" and current_user.get("_id") != student_id:
            raise HTTPException(status_code=403, detail="You can only view your own marks")

        response = {
            "student_id": student_id,
            "student_name": student["name"],
            "roll_no": student["roll_no"],
            "branch": student["branch"],
            "current_sem": student["current_sem"]
        }

        student_history = student.get("student_history", {})

        # ---------------- SEMESTER FILTER ----------------
        if semester:

            current_sem_marks = [
                mark for mark in student.get("marks", [])
                if mark.get("semester") == semester
            ]

            history_marks = []

            if isinstance(student_history, dict):
                history_marks = student_history.get(str(semester), [])

            elif isinstance(student_history, list):
                # fallback if old data stored as list
                for sem_marks in student_history:
                    history_marks.extend(sem_marks)

            all_marks = current_sem_marks + history_marks

            response.update({
                "semester": semester,
                "marks": all_marks,
                "total_subjects": len(all_marks),
                "average_marks": (
                    sum(mark["marks"] for mark in all_marks) / len(all_marks)
                    if all_marks else 0
                )
            })

        # ---------------- ALL MARKS ----------------
        else:

            all_marks = list(student.get("marks", []))

            if isinstance(student_history, dict):
                for marks in student_history.values():
                    all_marks.extend(marks)

            elif isinstance(student_history, list):
                for marks in student_history:
                    all_marks.extend(marks)

            if all_marks:
                response.update({
                    "all_marks": all_marks,
                    "total_subjects": len(all_marks),
                    "average_marks": sum(mark["marks"] for mark in all_marks) / len(all_marks),
                    "highest_mark": max(mark["marks"] for mark in all_marks),
                    "lowest_mark": min(mark["marks"] for mark in all_marks)
                })

            if student.get("student_cgpa"):
                response["cgpa_history"] = student["student_cgpa"]
                response["overall_cgpa"] = calculate_cgpa(all_marks) if all_marks else 0.0

        return response

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Marks error: {str(e)}")

    

@app.get("/get/student/{student_id}", response_model=StudentListResponse)
async def get_student_by_id(
    student_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Get specific student details
    Accessible by teachers only
    """
    if current_user.get("user_type") != "teacher":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Teachers only."
        )
    
    try:
        student = await students_collection.find_one({"_id": ObjectId(student_id)})
        
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Student not found"
            )
        
        student["_id"] = str(student["_id"])
        return student
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching student: {str(e)}"
        )

# Health check for database
@app.get("/health/db")
async def health_check_db():
    """Detailed database health check"""
    try:
        # Check MongoDB connection
        db_stats = await client.admin.command('dbStats')
        
        # Check collections
        collections = await db.list_collection_names()
        
        # Count documents
        student_count = await students_collection.count_documents({})
        teacher_count = await teachers_collection.count_documents({})
        
        return {
            "status": "healthy",
            "database": DB_NAME,
            "collections": collections,
            "stats": {
                "students": student_count,
                "teachers": teacher_count,
                "total_objects": db_stats.get("objects", 0),
                "data_size_mb": round(db_stats.get("dataSize", 0) / (1024 * 1024), 2)
            },
            "timestamp": datetime.utcnow().isoformat()
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database health check failed: {str(e)}"
        )

class StudentCreate(StudentBase):
    password: str = Field(..., min_length=6)

class StudentLogin(BaseModel):
    email: EmailStr
    password: str

class TeacherBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    subjects: List[str]
    
    @validator('subjects')
    def validate_subjects(cls, v):
        if not v:
            raise ValueError('At least one subject is required')
        return [subject.strip() for subject in v]

class TeacherCreate(TeacherBase):
    password: str = Field(..., min_length=6)

class TeacherLogin(BaseModel):
    email: EmailStr
    password: str

class StudentInDB(StudentBase):
    id: str = Field(..., alias="_id")
    password_hash: str
    marks: List[Marks] = []
    student_history: List[List[Marks]] = []
    student_cgpa: List[float] = []
    created_at: datetime
    updated_at: datetime
    is_active: bool = True

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True

class TeacherInDB(TeacherBase):
    id: str = Field(..., alias="_id")
    password_hash: str
    created_at: datetime
    updated_at: datetime
    is_active: bool = True

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user_type: str
    user_id: str
    name: str

class TokenData(BaseModel):
    email: Optional[str] = None
    user_type: Optional[str] = None

# Utility Functions
def verify_password(plain_password, hashed_password):
    """Verify a password against its hash"""
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    """Generate password hash"""
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """Create JWT access token"""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def authenticate_user(email: str, password: str, user_type: str):
    """Authenticate user based on email, password and user type"""
    if user_type == "student":
        user = await students_collection.find_one({"email": email})
        collection = students_collection
    else:
        user = await teachers_collection.find_one({"email": email})
        collection = teachers_collection
    
    if not user:
        return False
    
    if not verify_password(password, user["password_hash"]):
        return False
    
    if not user.get("is_active", True):
        return False
    
    # Convert ObjectId to string
    user["_id"] = str(user["_id"])
    return user



# Database Index Creation (Run once)
async def create_indexes():
    """Create necessary indexes for collections"""
    # Student indexes
    await students_collection.create_index([("email", ASCENDING)], unique=True)
    await students_collection.create_index([("roll_no", ASCENDING)], unique=True)
    await students_collection.create_index([("branch", ASCENDING)])
    
    # Teacher indexes
    await teachers_collection.create_index([("email", ASCENDING)], unique=True)
    await teachers_collection.create_index([("subjects", TEXT)])
    
    # Chat history indexes
    await chat_history_collection.create_index([("user_id", ASCENDING)])
    await chat_history_collection.create_index([("created_at", ASCENDING)])

# Startup event
@app.on_event("startup")
async def startup_db_client():
    """Initialize database connection and create indexes on startup"""
    print("Connecting to MongoDB...")
    try:
        # Test the connection
        await client.admin.command('ping')
        print("✅ MongoDB connection successful!")
        
        # Create indexes
        await create_indexes()
        print("✅ Database indexes created!")
    except Exception as e:
        print(f"❌ MongoDB connection failed: {e}")

# Shutdown event
@app.on_event("shutdown")
async def shutdown_db_client():
    """Close database connection on shutdown"""
    print("Closing MongoDB connection...")
    client.close()

# Routes
@app.post("/register/student", response_model=StudentBase, status_code=status.HTTP_201_CREATED)
async def register_student(student: StudentCreate):
    """
    Register a new student
    
    - **name**: Full name of the student
    - **email**: Educational email address
    - **password**: Password (min 6 characters)
    - **roll_no**: Unique roll number
    - **branch**: Branch of study
    - **current_sem**: Current semester (1-8)
    """
    
    # Check if email already exists
    existing_student = await students_collection.find_one({"email": student.email})
    if existing_student:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Check if roll number already exists
    existing_roll = await students_collection.find_one({"roll_no": student.roll_no})
    if existing_roll:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Roll number already registered"
        )
    
    # Prepare student document
    student_doc = {
        "name": student.name,
        "email": student.email,
        "password_hash": get_password_hash(student.password),
        "roll_no": student.roll_no,
        "branch": student.branch,
        "current_sem": student.current_sem,
        "marks": [],
        "student_history": {},
        "student_cgpa": [],
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "is_active": True
    }
    
    try:
        # Insert student into database
        result = await students_collection.insert_one(student_doc)
        student_doc["_id"] = str(result.inserted_id)
        
        # Return student data without password
        return {
            "name": student_doc["name"],
            "email": student_doc["email"],
            "roll_no": student_doc["roll_no"],
            "branch": student_doc["branch"],
            "current_sem": student_doc["current_sem"]
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Registration failed: {str(e)}"
        )

@app.post("/register/teacher", response_model=TeacherBase, status_code=status.HTTP_201_CREATED)
async def register_teacher(teacher: TeacherCreate):
    """
    Register a new teacher
    
    - **name**: Full name of the teacher
    - **email**: Email address
    - **password**: Password (min 6 characters)
    - **subjects**: List of subjects taught
    """
    
    # Check if email already exists
    existing_teacher = await teachers_collection.find_one({"email": teacher.email})
    if existing_teacher:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Prepare teacher document
    teacher_doc = {
        "name": teacher.name,
        "email": teacher.email,
        "password_hash": get_password_hash(teacher.password),
        "subjects": teacher.subjects,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "is_active": True
    }
    
    try:
        # Insert teacher into database
        result = await teachers_collection.insert_one(teacher_doc)
        teacher_doc["_id"] = str(result.inserted_id)
        
        # Return teacher data without password
        return {
            "name": teacher_doc["name"],
            "email": teacher_doc["email"],
            "subjects": teacher_doc["subjects"]
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Registration failed: {str(e)}"
        )

@app.post("/login", response_model=Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    """
    Login for both students and teachers
    
    - **username**: Email address
    - **password**: Password
    - **scope**: Leave empty
    """
    
    # Parse user type from form data (assuming it's passed as username:email:type)
    email = form_data.username
    password = form_data.password
    
    # Determine user type (this is a simplified approach)
    # In production, you might want a different approach
    user = None
    user_type = None
    
    # Try student login first
    user = await authenticate_user(email, password, "student")
    if user:
        user_type = "student"
    else:
        # Try teacher login
        user = await authenticate_user(email, password, "teacher")
        if user:
            user_type = "teacher"
    
    if not user or not user_type:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": email, "user_type": user_type},
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_type": user_type,
        "user_id": user["_id"],
        "name": user["name"]
    }

@app.post("/login/student", response_model=Token)
async def student_login(login_data: StudentLogin):
    """
    Student-specific login endpoint
    
    - **email**: Student email
    - **password**: Student password
    """
    
    user = await authenticate_user(login_data.email, login_data.password, "student")
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": login_data.email, "user_type": "student"},
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_type": "student",
        "user_id": user["_id"],
        "name": user["name"]
    }

@app.post("/login/teacher", response_model=Token)
async def teacher_login(login_data: TeacherLogin):
    """
    Teacher-specific login endpoint
    
    - **email**: Teacher email
    - **password**: Teacher password
    """
    
    user = await authenticate_user(login_data.email, login_data.password, "teacher")
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": login_data.email, "user_type": "teacher"},
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_type": "teacher",
        "user_id": user["_id"],
        "name": user["name"]
    }

@app.get("/me")
async def read_users_me(current_user: dict = Depends(get_current_user)):
    """
    Get current user information
    """
    # Remove sensitive data
    current_user.pop("password_hash", None)
    current_user.pop("_id", None)
    return current_user

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    try:
        # Check MongoDB connection
        await client.admin.command('ping')
        return {
            "status": "healthy",
            "database": "connected",
            "timestamp": datetime.utcnow().isoformat()
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database connection failed: {str(e)}"
        )

# Root endpoint
@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "message": "Welcome to AI Student Assistant API",
        "version": "2.1.0",
        "docs": "/docs",
        "endpoints": {
            "register": ["POST /register/student", "POST /register/teacher"],
            "login": ["POST /login", "POST /login/student", "POST /login/teacher"],
            "user": ["GET /me"],
            "health": ["GET /health"]
        }
    }

# if __name__ == "__main__":
#     import uvicorn
#     uvicorn.run(
#         "main:app",
#         host="0.0.0.0",
#         port=8000,
#         reload=True,
#         log_level="info"
#     )
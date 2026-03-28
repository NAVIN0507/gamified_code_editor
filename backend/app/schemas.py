from pydantic import BaseModel, ConfigDict
from typing import List, Optional

class OrganizationCreate(BaseModel):
    name: str

class OrganizationRead(BaseModel):
    id: int
    name: str
    created_at: str

    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    role: str = "student"
    organization_id: int


class UserRead(BaseModel):
    id: int
    name: str
    email: str
    role: str
    organization_id: int
    
    model_config = ConfigDict(from_attributes=True)


class ProblemCreate(BaseModel):
    title: str
    description: str
    difficulty: str
    tags: List[str]
    constraints: str



class TestCaseCreate(BaseModel):
    input_data: str
    expected_output: str
    is_hidden: bool = False



from pydantic import BaseModel, ConfigDict, field_validator
from typing import List, Optional

class ProblemRead(BaseModel):
    id: int
    title: str
    description: str
    difficulty: str
    tags: List[str]
    constraints: str
    author_id: Optional[int]

    @field_validator('tags', mode='before')
    @classmethod
    def parse_tags(cls, v):
        if isinstance(v, str):
            return [t.strip() for t in v.split(",") if t.strip()]
        return v

    model_config = ConfigDict(from_attributes=True)


class SubmissionCreate(BaseModel):
    problem_id: int
    language: str
    source_code: str


class TestCaseResult(BaseModel):
    testcase_id: int
    passed: bool
    input_data_visible: Optional[str]
    expected_output_visible: Optional[str]
    actual_output: str



class SubmissionResult(BaseModel):
    submission_id: int
    verdict: str
    results: List[TestCaseResult]


class RunRequest(BaseModel):
    source_code: str
    language: str
    stdin: str = ""


class RunResult(BaseModel):
    stdout: str
    stderr: str
    exit_code: int

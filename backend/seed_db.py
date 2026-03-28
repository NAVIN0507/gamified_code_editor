import sys
import os

from app.database import SessionLocal, engine
from app import models

def seed():
    print("Seeding database directly...")
    models.Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        from app.routes.auth import get_password_hash
        from datetime import datetime
        
        # Create Organization
        org = db.query(models.Organization).filter(models.Organization.name == "Test Org").first()
        if not org:
            org = models.Organization(name="Test Org", created_at=datetime.now(datetime.UTC).isoformat())
            db.add(org)
            print(f"Created Organization: {org.name} (ID: {org.id})")

        # Create student user
        user = db.query(models.User).filter(models.User.email == "test@test.com").first()
        if not user:
            user = models.User(
                name="Test Student", 
                email="test@test.com", 
                hashed_password=get_password_hash("password123"), 
                role="student",
                organization_id=org.id
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            print(f"Created Student User: {user.name} (ID: {user.id})")

        # Create teacher user
        teacher = db.query(models.User).filter(models.User.email == "teacher@test.com").first()
        if not teacher:
            teacher = models.User(
                name="Test Teacher", 
                email="teacher@test.com", 
                hashed_password=get_password_hash("password123"), 
                role="teacher",
                organization_id=org.id
            )
            db.add(teacher)
            db.commit()
            db.refresh(teacher)
            print(f"Created Teacher User: {teacher.name} (ID: {teacher.id})")
        def seed_problem(title, desc, diff, tags, constraints, testcases):
            problem = db.query(models.Problem).filter(models.Problem.title == title).first()
            if not problem:
                problem = models.Problem(
                    title=title, description=desc, difficulty=diff, tags=tags, constraints=constraints, author_id=teacher.id
                )
                db.add(problem)
                db.commit()
                db.refresh(problem)
                print(f"Created Problem: {problem.title} (ID: {problem.id})")
                
                for tc in testcases:
                    db.add(models.TestCase(
                        problem_id=problem.id,
                        input_data=tc["input"],
                        expected_output=tc["output"],
                        is_hidden=tc.get("hidden", False)
                    ))
                db.commit()
                print(f"Created Test Cases for {title}")


        # 1. Two Sum
        seed_problem(
            "Two Sum",
            "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.",
            "Easy", "Array,Hash Table",
            "- 2 <= nums.length <= 10^4\n- -10^9 <= nums[i] <= 10^9\n- -10^9 <= target <= 10^9\n- Only one valid answer exists.",
            [
                {"input": "nums = [2,7,11,15]\ntarget = 9", "output": "[0, 1]"},
                {"input": "nums = [3,2,4]\ntarget = 6", "output": "[1, 2]", "edge": "BOUNDARY", "constraint": "INDEX_ERROR"}
            ]
        )

        # 2. Palindrome Number
        seed_problem(
            "Palindrome Number",
            "Given an integer `x`, return `true` if `x` is a palindrome, and `false` otherwise.",
            "Easy", "Math",
            "- -2^31 <= x <= 2^31 - 1",
            [
                {"input": "x = 121", "output": "True"},
                {"input": "x = -121", "output": "False", "edge": "NEGATIVE", "constraint": "NONE"},
                {"input": "x = 10", "output": "False"}
            ]
        )

        # 3. Valid Parentheses
        seed_problem(
            "Valid Parentheses",
            "Given a string `s` containing just the characters `'(', ')', '{', '}', '['` and `']'`, determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.",
            "Easy", "String,Stack",
            "- 1 <= s.length <= 10^4\n- s consists of parentheses only '()[]{}'.",
            [
                {"input": "s = \"()\"", "output": "True"},
                {"input": "s = \"()[]{}\"", "output": "True"},
                {"input": "s = \"(]\"", "output": "False", "edge": "MISMATCH", "constraint": "NONE"}
            ]
        )

        # 4. Maximum Subarray
        seed_problem(
            "Maximum Subarray",
            "Given an integer array `nums`, find the subarray with the largest sum, and return its sum.",
            "Medium", "Array,Divide and Conquer,Dynamic Programming",
            "- 1 <= nums.length <= 10^5\n- -10^4 <= nums[i] <= 10^4",
            [
                {"input": "nums = [-2,1,-3,4,-1,2,1,-5,4]", "output": "6"},
                {"input": "nums = [1]", "output": "1"},
                {"input": "nums = [5,4,-1,7,8]", "output": "23", "edge": "ALL_POSITIVE", "complexity": "O(N)"}
            ]
        )

        # 5. Climbing Stairs
        seed_problem(
            "Climbing Stairs",
            "You are climbing a staircase. It takes `n` steps to reach the top.\n\nEach time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?",
            "Easy", "Math,Dynamic Programming,Memoization",
            "- 1 <= n <= 45",
            [
                {"input": "n = 2", "output": "2"},
                {"input": "n = 3", "output": "3"},
                {"input": "n = 45", "output": "1836311903", "edge": "LARGE_N", "constraint": "TIME_LIMIT", "complexity": "O(N)"}
            ]
        )

        # 6. Container With Most Water
        seed_problem(
            "Container With Most Water",
            "You are given an integer array `height` of length `n`. There are `n` vertical lines drawn such that the two endpoints of the `ith` line are `(i, 0)` and `(i, height[i])`.\n\nFind two lines that together with the x-axis form a container, such that the container contains the most water.\n\nReturn the maximum amount of water a container can store.",
            "Medium", "Array,Two Pointers,Greedy",
            "- n == height.length\n- 2 <= n <= 10^5\n- 0 <= height[i] <= 10^4",
            [
                {"input": "height = [1,8,6,2,5,4,8,3,7]", "output": "49", "complexity": "O(N)"},
                {"input": "height = [1,1]", "output": "1"}
            ]
        )

    except Exception as e:
        print(f"Seed failed: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed()


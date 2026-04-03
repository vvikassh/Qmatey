import sys
import os

# Ensure backend can be imported
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from services.vector_db import vector_db

def test_db():
    print("Vector DB initialized successfully.")
    stats = vector_db.get_stats()
    print("Initial Stats:", stats)
    
    # Try adding a test FAQ
    print("Adding a test FAQ...")
    vector_db.add_faq(
        question="What is the meaning of life?",
        answer="42",
        department="Philosophy"
    )
    
    stats_after = vector_db.get_stats()
    print("Stats after insert:", stats_after)

    print("Success! Chroma DB is working.")

if __name__ == "__main__":
    test_db()

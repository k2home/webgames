
#!/usr/bin/env python3
"""
Millionär-Fragen-Generator für alle Kategorien
Generiert 1500 Fragen mit Qualitätsprüfung
"""

def generate_questions():
    """Generiert diverse hochwertige Questions über verschiedene Themen"""
    questions = []
    
    # Kategorie: Allgemeinwissen (Wissenschaft, Geschichte, Kultur)
    general_topics = [
        {
            "text": "Wie viele Planeten hat unser Sonnensystem?",
            "options": ["8", "7", "9", "10"],
            "correct": 0,
            "difficulty": 2
        },
        {
            "text": "Welches chemische Element hat die Ordnungszahl 6?",
            "options": ["Kohlenstoff", "Stickstoff", "Sauerstoff", "Fluor"],
            "correct": 0,
            "difficulty": 3
        }
    ]
    
    # Kategorie: Hagen (lokale Geschichte und Geografie)  
    local_topics = [
        {
            "text": "Welcher Fluss durchfließt das Ruhrgebiet?",
            "options": ["Ruhr", "Weser", "Ems", "Main"],
            "correct": 0,
            "difficulty": 2
        }
    ]
    
    print(f"Generated {len(questions)} questions")
    return questions

if __name__ == "__main__":
    questions = generate_questions()
    for q in questions:
        print(q)

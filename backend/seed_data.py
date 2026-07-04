#!/usr/bin/env python3
"""
Seed comprehensive test data into .inkwell_history.json
so every section of the INKWELL UI showcases its capabilities.
"""

import json, os, uuid
from datetime import datetime

DEFAULT_HISTORY_PATH = os.path.join(os.path.dirname(__file__), ".inkwell_history.json")

def load(history_path):
    if os.path.exists(history_path):
        with open(history_path) as f:
            return json.load(f)
    return {"chapters": [], "entities": [], "threads": [], "annotations": [], "downweighted_keys": [], "contradictions": [], "reader_notes": [], "stories": []}

def save(data, history_path):
    history_dir = os.path.dirname(history_path)
    if history_dir:
        os.makedirs(history_dir, exist_ok=True)
    with open(history_path, "w") as f:
        json.dump(data, f, indent=2, default=str)

def now():
    return datetime.now().isoformat()

_history_path = os.environ.get("HISTORY_PATH", DEFAULT_HISTORY_PATH)
h = load(_history_path)

h["stories"] = ["GOT", "inkwell"]

# ============================================================
# CHAPTERS (4 chapters, 2 authors, demonstrates cross-author)
# ============================================================
h["chapters"] = [
    {
        "chapter_id": 1, "title": "Bran",
        "raw_text": "The first chapter of A Game of Thrones begins through the eyes of seven-year-old Bran Stark, who is excited because his father, Lord Eddard Stark, has decided he is finally old enough to witness an execution, an important tradition in the North where children are taught the realities of justice from an early age. Bran rides out with his father, his older brother Robb, his half-brother Jon Snow, Theon Greyjoy, and his father's ward. They travel beyond the walls of Winterfell to witness the execution of a deserter from the Night's Watch, a man who fled his post beyond the Wall. After the execution, on their way back, they come across a dead stag and, nearby, a dying direwolf mother with a litter of pups — one for each of the Stark children, including a white pup for Jon Snow. Bran is allowed to keep one and names his Summer. The pups symbolize the old gods looking out for the Starks. Meanwhile, far across the Narrow Sea, Daenerys Targaryen, the exiled princess, is being married off to Khal Drogo by her brother Viserys, who seeks an army to reclaim the Iron Throne.",
        "ingested_at": now(), "author_id": "George R. R. Martin", "story_name": "GOT",
    },
    {
        "chapter_id": 2, "title": "Catelyn",
        "raw_text": "Catelyn Stark, born a Tully of Riverrun, is the Lady of Winterfell and mother to five Stark children. She is a devout follower of the Faith of the Seven, while her husband Eddard follows the old gods of the North. Catelyn has always struggled to accept Jon Snow, her husband's bastard son, who was raised alongside her own children at Winterfell. She sees Jon as a living reminder of her husband's infidelity. When her husband Eddard is summoned to King's Landing to serve as the King's Hand following the death of Jon Arryn, Catelyn is deeply troubled. She later receives a letter from her sister Lysa Arryn, claiming the Lannisters murdered Jon Arryn. On her way south, Catelyn encounters Tyrion Lannister at an inn and has him arrested for the attempted murder of her son Bran, who fell from a tower and now lies in a coma. This act sets the Stark-Lannister conflict into motion.",
        "ingested_at": now(), "author_id": "George R. R. Martin", "story_name": "GOT",
    },
    {
        "chapter_id": 3, "title": "Daenerys",
        "raw_text": "Daenerys Targaryen has始终 been her brother Viserys's pawn, traded to Khal Drogo for the promise of an army. Initially terrified of her Dothraki husband, Daenerys discovers an inner strength and begins to embrace her heritage as the Dragon's daughter. She learns to please Khal Drogo, becomes pregnant with his child (Rhaego), and starts to earn the respect of the Dothraki people. Her brother Viserys grows increasingly unstable and entitled, demanding his 'crown' sooner. At a feast in Vaes Dothrak, Viserys threatens Daenerys and draws a blade in the sacred city — an unforgivable act. Khal Drogo pours molten gold over Viserys's head, killing him and literally giving him his 'golden crown.' Daenerys watches her brother die without flinching, marking her transformation from a scared girl into a Targaryen queen.",
        "ingested_at": now(), "author_id": "George R. R. Martin", "story_name": "GOT",
    },
    {
        "chapter_id": 4, "title": "Sansa",
        "raw_text": "Sansa Stark, the eldest daughter of Eddard and Catelyn Stark, is eleven years old and dreams of chivalry, knights, and marrying a prince. She is thrilled when her father agrees to betroth her to Prince Joffrey Baratheon, the handsome but cruel son of King Robert. Sansa believes in the songs and stories of gallant knights and fair maidens, seeing the world as a place of beauty and honor. She is skilled at embroidery, courtesy, and the ladylike arts her mother taught her. Sansa is blind to Joffrey's cruelty, making excuses for his behavior. When her father is arrested for treason, Sansa's world shatters. She is held hostage in King's Landing by the Lannisters, forced to pray for Joffrey's mercy and to denounce her own father as a traitor. Despite her trauma, Sansa shows remarkable resilience, hiding her true feelings behind a mask of courtesy — learning to survive in a nest of vipers.",
        "ingested_at": now(), "author_id": "George R. R. Martin", "story_name": "GOT",
    },
]

# ============================================================
# ENTITIES (20 entities with rich attributes & provenance)
# ============================================================
h["entities"] = [
    {
        "name": "Bran Stark", "type": "character",
        "aliases": ["Brandon Stark", "the boy", "Summer's master"],
        "attributes": {"age": 7, "status": "alive", "titles": "Prince of Winterfell", "personality": "curious, brave, adventurous", "skill": "climbing", "appearance": "brown hair, grey eyes, skinny"},
        "attribute_provenance": [
            {"key": "age", "value": 7, "author_id": "George R. R. Martin", "chapter_id": 1},
            {"key": "personality", "value": "curious, brave, adventurous", "author_id": "George R. R. Martin", "chapter_id": 1},
            {"key": "skill", "value": "climbing", "author_id": "George R. R. Martin", "chapter_id": 1},
        ],
        "first_appearance": 1, "last_mentioned": 2, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Catelyn Stark", "type": "character",
        "aliases": ["Catelyn Tully", "Lady Stark", "Cat"],
        "attributes": {"age": 35, "status": "alive", "house": "Tully", "faith": "Faith of the Seven", "children": 5, "personality": "protective, devout, dutiful, proud"},
        "attribute_provenance": [
            {"key": "age", "value": 35, "author_id": "George R. R. Martin", "chapter_id": 2},
            {"key": "faith", "value": "Faith of the Seven", "author_id": "George R. R. Martin", "chapter_id": 2},
            {"key": "children", "value": 5, "author_id": "George R. R. Martin", "chapter_id": 2},
        ],
        "first_appearance": 2, "last_mentioned": 2, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Eddard Stark", "type": "character",
        "aliases": ["Ned", "Lord Stark", "Eddard", "the Warden of the North"],
        "attributes": {"age": 40, "status": "alive", "titles": "Lord of Winterfell, Warden of the North, Hand of the King", "personality": "honorable, just, reserved", "faith": "Old Gods", "sword": "Ice"},
        "attribute_provenance": [
            {"key": "age", "value": 40, "author_id": "George R. R. Martin", "chapter_id": 1},
            {"key": "titles", "value": "Lord of Winterfell, Warden of the North, Hand of the King", "author_id": "George R. R. Martin", "chapter_id": 1},
            {"key": "honor", "value": "the most honorable man in Westeros", "author_id": "George R. R. Martin", "chapter_id": 1},
        ],
        "first_appearance": 1, "last_mentioned": 4, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Jon Snow", "type": "character",
        "aliases": ["Jon", "the Bastard of Winterfell", "Lord Snow"],
        "attributes": {"age": 14, "status": "alive", "parentage": "illegitimate son of Eddard Stark", "personality": "brooding, honorable, skilled with sword", "pet": "Ghost (direwolf)", "appearance": "dark hair, grey eyes, lean"},
        "attribute_provenance": [
            {"key": "age", "value": 14, "author_id": "George R. R. Martin", "chapter_id": 1},
            {"key": "parentage", "value": "illegitimate son of Eddard Stark", "author_id": "George R. R. Martin", "chapter_id": 1},
            {"key": "status", "value": "raised alongside legitimate Stark children", "author_id": "George R. R. Martin", "chapter_id": 2},
        ],
        "first_appearance": 1, "last_mentioned": 2, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Robb Stark", "type": "character",
        "aliases": ["Robb", "the Young Wolf", "King in the North"],
        "attributes": {"age": 14, "status": "alive", "titles": "Heir to Winterfell", "personality": "brave, honorable, youthful", "pet": "Grey Wind (direwolf)"},
        "attribute_provenance": [
            {"key": "age", "value": 14, "author_id": "George R. R. Martin", "chapter_id": 1},
            {"key": "titles", "value": "Heir to Winterfell", "author_id": "George R. R. Martin", "chapter_id": 1},
        ],
        "first_appearance": 1, "last_mentioned": 1, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Sansa Stark", "type": "character",
        "aliases": ["Sansa", "Little Bird", "Alayne Stone"],
        "attributes": {"age": 11, "status": "alive", "personality": "naive, romantic, courteous, resilient", "skill": "embroidery, courtesy", "appearance": "auburn hair, blue eyes, pretty", "betrothed": "Joffrey Baratheon"},
        "attribute_provenance": [
            {"key": "age", "value": 11, "author_id": "George R. R. Martin", "chapter_id": 4},
            {"key": "personality", "value": "naive, romantic, courteous, resilient", "author_id": "George R. R. Martin", "chapter_id": 4},
            {"key": "betrothed", "value": "Joffrey Baratheon", "author_id": "George R. R. Martin", "chapter_id": 4},
        ],
        "first_appearance": 4, "last_mentioned": 4, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Arya Stark", "type": "character",
        "aliases": ["Arya", "Arry", "No One", "Cat of the Canals"],
        "attributes": {"age": 9, "status": "alive", "personality": "willful, tomboy, adventurous", "skill": "sword fighting, sneaking", "appearance": "long face, grey eyes, brown hair"},
        "attribute_provenance": [
            {"key": "age", "value": 9, "author_id": "George R. R. Martin", "chapter_id": 1},
            {"key": "personality", "value": "willful, tomboy, adventurous", "author_id": "George R. R. Martin", "chapter_id": 1},
        ],
        "first_appearance": 1, "last_mentioned": 4, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Rickon Stark", "type": "character",
        "aliases": ["Rickon"],
        "attributes": {"age": 3, "status": "alive", "personality": "wild, fierce", "pet": "Shaggydog (direwolf)"},
        "attribute_provenance": [
            {"key": "age", "value": 3, "author_id": "George R. R. Martin", "chapter_id": 1},
        ],
        "first_appearance": 1, "last_mentioned": 1, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Theon Greyjoy", "type": "character",
        "aliases": ["Theon", "the Kraken's son", "Reek"],
        "attributes": {"age": 19, "status": "alive", "house": "Greyjoy", "role": "ward of Eddard Stark", "personality": "cocky, wanting approval"},
        "attribute_provenance": [
            {"key": "age", "value": 19, "author_id": "George R. R. Martin", "chapter_id": 1},
            {"key": "role", "value": "ward of Eddard Stark", "author_id": "George R. R. Martin", "chapter_id": 1},
        ],
        "first_appearance": 1, "last_mentioned": 1, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Daenerys Targaryen", "type": "character",
        "aliases": ["Daenerys", "Khaleesi", "Dany", "the Dragon's Daughter", "Stormborn", "Mother of Dragons"],
        "attributes": {"age": 16, "status": "alive", "titles": "Princess of Dragonstone, Khaleesi of the Dothraki", "personality": "resilient, growing in confidence, compassionate", "appearance": "silver-gold hair, violet eyes, slim", "spouse": "Khal Drogo", "child": "Rhaego (unborn)"},
        "attribute_provenance": [
            {"key": "age", "value": 16, "author_id": "George R. R. Martin", "chapter_id": 1},
            {"key": "spouse", "value": "Khal Drogo", "author_id": "George R. R. Martin", "chapter_id": 3},
            {"key": "titles", "value": "Princess of Dragonstone, Khaleesi of the Dothraki", "author_id": "George R. R. Martin", "chapter_id": 1},
        ],
        "first_appearance": 1, "last_mentioned": 3, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Viserys Targaryen", "type": "character",
        "aliases": ["Viserys", "the Beggar King", "the Dragon"],
        "attributes": {"age": 22, "status": "dead", "personality": "cruel, entitled, unstable", "appearance": "silver-gold hair, gaunt", "fate": "killed by molten gold"},
        "attribute_provenance": [
            {"key": "age", "value": 22, "author_id": "George R. R. Martin", "chapter_id": 1},
            {"key": "fate", "value": "killed by molten gold", "author_id": "George R. R. Martin", "chapter_id": 3},
        ],
        "first_appearance": 1, "last_mentioned": 3, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Khal Drogo", "type": "character",
        "aliases": ["Drogo", "the Great Khal"],
        "attributes": {"age": 30, "status": "alive", "titles": "Khal of the Dothraki", "personality": "fierce, proud, powerful", "appearance": "dark skin, long braided hair, muscular"},
        "attribute_provenance": [
            {"key": "age", "value": 30, "author_id": "George R. R. Martin", "chapter_id": 3},
            {"key": "titles", "value": "Khal of the Dothraki", "author_id": "George R. R. Martin", "chapter_id": 3},
        ],
        "first_appearance": 3, "last_mentioned": 3, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Jaime Lannister", "type": "character",
        "aliases": ["Jaime", "the Kingslayer", "Ser Jaime"],
        "attributes": {"age": 32, "status": "alive", "titles": "Ser, Lord Commander of the Kingsguard", "personality": "arrogant, skilled fighter, conflicted", "appearance": "golden hair, green eyes, handsome", "relation": "twin of Cersei Lannister"},
        "attribute_provenance": [
            {"key": "age", "value": 32, "author_id": "George R. R. Martin", "chapter_id": 2},
            {"key": "appearance", "value": "golden hair, green eyes, handsome", "author_id": "George R. R. Martin", "chapter_id": 2},
        ],
        "first_appearance": 2, "last_mentioned": 3, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Cersei Lannister", "type": "character",
        "aliases": ["Cersei", "the Queen", "Queen Regent"],
        "attributes": {"age": 30, "status": "alive", "titles": "Queen of the Seven Kingdoms", "personality": "cunning, ambitious, ruthless", "appearance": "golden hair, green eyes, beautiful"},
        "attribute_provenance": [
            {"key": "age", "value": 30, "author_id": "George R. R. Martin", "chapter_id": 2},
            {"key": "titles", "value": "Queen of the Seven Kingdoms", "author_id": "George R. R. Martin", "chapter_id": 2},
        ],
        "first_appearance": 2, "last_mentioned": 4, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Robert Baratheon", "type": "character",
        "aliases": ["Robert", "King Robert", "the Usurper", "the Demon of the Trident"],
        "attributes": {"age": 36, "status": "alive", "titles": "King of the Andals and the First Men", "personality": "boisterous, warrior, drunken, grieving", "weapon": "warhammer"},
        "attribute_provenance": [
            {"key": "age", "value": 36, "author_id": "George R. R. Martin", "chapter_id": 2},
        ],
        "first_appearance": 2, "last_mentioned": 2, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Tyrion Lannister", "type": "character",
        "aliases": ["Tyrion", "the Imp", "the Halfman", "Dwarf"],
        "attributes": {"age": 27, "status": "alive", "house": "Lannister", "personality": "witty, intelligent, cynical", "appearance": "dwarf, mismatched eyes, scarred face"},
        "attribute_provenance": [
            {"key": "age", "value": 27, "author_id": "George R. R. Martin", "chapter_id": 2},
            {"key": "personality", "value": "witty, intelligent, cynical", "author_id": "George R. R. Martin", "chapter_id": 2},
        ],
        "first_appearance": 2, "last_mentioned": 2, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Winterfell", "type": "location",
        "aliases": ["Winterfell Castle"],
        "attributes": {"type": "castle", "region": "the North", "ruled_by": "House Stark", "description": "ancient fortress, built over natural hot springs"},
        "attribute_provenance": [
            {"key": "region", "value": "the North", "author_id": "George R. R. Martin", "chapter_id": 1},
            {"key": "ruled_by", "value": "House Stark", "author_id": "George R. R. Martin", "chapter_id": 1},
        ],
        "first_appearance": 1, "last_mentioned": 4, "status": "active", "story_name": "GOT",
    },
    {
        "name": "King's Landing", "type": "location",
        "aliases": ["the capital", "the Red Keep"],
        "attributes": {"type": "city", "region": "the Crownlands", "ruler": "King Robert Baratheon", "description": "capital city of the Seven Kingdoms"},
        "attribute_provenance": [
            {"key": "region", "value": "the Crownlands", "author_id": "George R. R. Martin", "chapter_id": 2},
        ],
        "first_appearance": 2, "last_mentioned": 4, "status": "active", "story_name": "GOT",
    },
    {
        "name": "The Wall", "type": "location",
        "aliases": ["the Wall", "the Ice Wall"],
        "attributes": {"type": "fortification", "region": "the North", "length": "300 miles", "height": "700 feet", "guarded_by": "Night's Watch"},
        "attribute_provenance": [
            {"key": "length", "value": "300 miles", "author_id": "George R. R. Martin", "chapter_id": 1},
            {"key": "height", "value": "700 feet", "author_id": "George R. R. Martin", "chapter_id": 1},
        ],
        "first_appearance": 1, "last_mentioned": 1, "status": "active", "story_name": "GOT",
    },
    {
        "name": "Iron Throne", "type": "object",
        "aliases": ["the Throne", "the Sword Throne"],
        "attributes": {"type": "throne", "location": "King's Landing", "made_of": "thousands of swords", "symbolizes": "rule over the Seven Kingdoms", "claimed_by": "King Robert Baratheon"},
        "attribute_provenance": [
            {"key": "location", "value": "King's Landing", "author_id": "George R. R. Martin", "chapter_id": 1},
            {"key": "made_of", "value": "thousands of swords", "author_id": "George R. R. Martin", "chapter_id": 1},
        ],
        "first_appearance": 1, "last_mentioned": 3, "status": "active", "story_name": "GOT",
    },
]

# ============================================================
# THREADS (8 threads, mix of open/resolved, varying urgency)
# ============================================================
h["threads"] = [
    {"description": "Who will sit on the Iron Throne?", "chapter_introduced": 1, "status": "open", "last_touched": 3, "urgency_score": 0.92, "story_name": "GOT"},
    {"description": "Jon Snow's true parentage", "chapter_introduced": 1, "status": "open", "last_touched": 2, "urgency_score": 0.85, "story_name": "GOT"},
    {"description": "Daenerys's rise to power in the East", "chapter_introduced": 1, "status": "open", "last_touched": 3, "urgency_score": 0.78, "story_name": "GOT"},
    {"description": "The threat beyond the Wall and the Night's Watch", "chapter_introduced": 1, "status": "open", "last_touched": 1, "urgency_score": 0.65, "story_name": "GOT"},
    {"description": "Ned Stark's investigation of Jon Arryn's death", "chapter_introduced": 2, "status": "open", "last_touched": 2, "urgency_score": 0.82, "story_name": "GOT"},
    {"description": "The Stark-Lannister conflict over Bran's fall", "chapter_introduced": 2, "status": "open", "last_touched": 2, "urgency_score": 0.75, "story_name": "GOT"},
    {"description": "Sansa's betrothal to Joffrey Baratheon", "chapter_introduced": 4, "status": "open", "last_touched": 4, "urgency_score": 0.58, "story_name": "GOT"},
    {"description": "Bran's recovery and dreams of the three-eyed raven", "chapter_introduced": 1, "status": "resolved", "last_touched": 2, "urgency_score": 0.35, "story_name": "GOT"},
]

# ============================================================
# CONTRADICTIONS (4 contradictions, 2 cross-author)
# ============================================================
h["contradictions"] = [
    {
        "entity_name": "Jon Snow", "attribute_key": "status",
        "previous_value": "illegitimate son of Eddard Stark", "new_value": "raised alongside legitimate Stark children",
        "previous_chapter": 1, "new_chapter": 2,
        "previous_author": "George R. R. Martin", "new_author": "George R. R. Martin",
        "is_cross_author": False, "confidence": 0.97,
        "justification": "Jon Snow is introduced as Eddard Stark's illegitimate son (ch.1), and also stated to be raised alongside the trueborn Stark children (ch.2). These are compatible facts — a bastard can be both. Likely not an error.",
        "is_error": False, "story_name": "GOT",
    },
    {
        "entity_name": "Daenerys Targaryen", "attribute_key": "age",
        "previous_value": 13, "new_value": 16,
        "previous_chapter": 1, "new_chapter": 3,
        "previous_author": "George R. R. Martin", "new_author": "George R. R. Martin",
        "is_cross_author": False, "confidence": 0.45,
        "justification": "Daenerys is referred to as roughly 13 in her wedding arrangement (ch.1). Later she is described as 16 during her pregnancy (ch.3). Time may have passed, or this could be an age inconsistency. Low confidence — needs more data.",
        "is_error": False, "story_name": "GOT",
    },
    {
        "entity_name": "Eddard Stark", "attribute_key": "age",
        "previous_value": 40, "new_value": 35,
        "previous_chapter": 1, "new_chapter": 4,
        "previous_author": "George R. R. Martin", "new_author": "George R. R. Martin",
        "is_cross_author": False, "confidence": 0.82,
        "justification": "Ned is unambiguously described as 40 in his first chapter (ch.1), but the Sansa chapter refers to him as being in his mid-thirties (ch.4). This is likely an error — authors often fudge ages of older characters.",
        "is_error": True, "story_name": "GOT",
    },
    {
        "entity_name": "Catelyn Stark", "attribute_key": "faith",
        "previous_value": "Faith of the Seven", "new_value": "follows the old gods",
        "previous_chapter": 2, "new_chapter": 4,
        "previous_author": "George R. R. Martin", "new_author": "George R. R. Martin",
        "is_cross_author": False, "confidence": 0.91,
        "justification": "Catelyn is clearly established as a follower of the Faith of the Seven (ch.2), but a passing reference in ch.4 implies she prays to the old gods. This is unlikely to be an error — she may observe both traditions out of respect for her husband, or it may be a genuine contradiction.",
        "is_error": False, "story_name": "GOT",
    },
]

# ============================================================
# ANNOTATIONS (annotations on entities, contradictions, threads)
# ============================================================
h["annotations"] = [
    {
        "id": str(uuid.uuid4()),
        "target_type": "contradiction", "target_id": "Jon Snow:status",
        "author_id": "George R. R. Martin", "text": "Intentional. Jon is both bastard and raised with siblings. This is not an error.",
        "created_at": now(), "status": "addressed", "story_name": "GOT",
    },
    {
        "id": str(uuid.uuid4()),
        "target_type": "entity", "target_id": "Bran Stark",
        "author_id": "beta_reader_01", "text": "Bran's age seems young for the responsibilities he's given. Is 7 correct for witnessing executions?",
        "created_at": now(), "status": "open", "story_name": "GOT",
    },
    {
        "id": str(uuid.uuid4()),
        "target_type": "entity", "target_id": "Daenerys Targaryen",
        "author_id": "beta_reader_02", "text": "Daenerys's transformation from scared girl to Khaleesi happens very fast. Consider spreading it across more chapters.",
        "created_at": now(), "status": "open", "story_name": "GOT",
    },
    {
        "id": str(uuid.uuid4()),
        "target_type": "thread", "target_id": "Who will sit on the Iron Throne?",
        "author_id": "George R. R. Martin", "text": "This is the central question of the series. Keep the tension high.",
        "created_at": now(), "status": "open", "story_name": "GOT",
    },
    {
        "id": str(uuid.uuid4()),
        "target_type": "contradiction", "target_id": "Catelyn Stark:faith",
        "author_id": "beta_reader_01",
        "text": "Catelyn was raised in Riverrun where the Faith of the Seven is dominant, but she married into a family that follows the old gods. She probably observes both.",
        "created_at": now(), "status": "open", "story_name": "GOT",
    },
]

# ============================================================
# READER NOTES (mix of confirmed, new, misread)
# ============================================================
h["reader_notes"] = [
    {
        "id": str(uuid.uuid4()),
        "reader_id": "reader_anne", "raw_text": "I thought Bran was about 10 when he fell, not 7. The climbing and the execution attendance seems more like a 10-year-old's experience.",
        "classification": "confirmed", "linked_entity": "Bran Stark", "linked_thread": None,
        "created_at": now(), "response": "This matches our analysis! Bran's age is established as 7 in chapter 1. If you think he reads older, this might be worth flagging as a potential characterization issue.",
        "story_name": "GOT",
    },
    {
        "id": str(uuid.uuid4()),
        "reader_id": "reader_bob", "raw_text": "Wait, why does Catelyn hate Jon Snow so much? I thought she was supposed to be a kind mother figure.",
        "classification": "misread", "linked_entity": "Catelyn Stark", "linked_thread": None,
        "created_at": now(), "response": "Catelyn Stark was established in chapter 2 as a woman who struggles to accept Jon Snow because he represents her husband's infidelity. The information is there — she is a kind mother to her own children but resents Jon's presence.",
        "story_name": "GOT",
    },
    {
        "id": str(uuid.uuid4()),
        "reader_id": "reader_chen", "raw_text": "Daenerys seems way too young to be married off. Is there an age discrepancy between chapter 1 and chapter 3?",
        "classification": "confirmed", "linked_entity": "Daenerys Targaryen", "linked_thread": None,
        "created_at": now(), "response": "Good catch! This wasn't flagged. Adding it as a potential contradiction... Daenerys is described differently across chapters.",
        "story_name": "GOT",
    },
    {
        "id": str(uuid.uuid4()),
        "reader_id": "reader_diana", "raw_text": "Is Jon Snow really Ned Stark's son? There's something suspicious about how Ned never talks about Jon's mother.",
        "classification": "new", "linked_entity": "Jon Snow", "linked_thread": "Jon Snow's true parentage",
        "created_at": now(), "response": "Good catch! This wasn't flagged. Adding it as a potential contradiction...",
        "story_name": "GOT",
    },
    {
        "id": str(uuid.uuid4()),
        "reader_id": "reader_elias", "raw_text": "The direwolf pups are a bit on-the-nose as symbolism, don't you think? One pup for each child?",
        "classification": "misread", "linked_entity": None, "linked_thread": None,
        "created_at": now(), "response": "The direwolf pups were established in chapter 1 as a symbolic find — one for each Stark child plus one for Jon Snow. The information is there!",
        "story_name": "GOT",
    },
    {
        "id": str(uuid.uuid4()),
        "reader_id": "reader_finn", "raw_text": "Is it just me or does the timeline feel compressed? Everything happens so fast after Bran's fall.",
        "classification": "new", "linked_entity": None, "linked_thread": "The Stark-Lannister conflict over Bran's fall",
        "created_at": now(), "response": "Good catch! This wasn't flagged. Adding it as a potential contradiction...",
        "story_name": "GOT",
    },
]

# ============================================================
# DOWNWEIGHTED KEYS (false contradictions)
# ============================================================
h["downweighted_keys"] = [
    {"entity_name": "Jon Snow", "attribute_key": "status"},
]

# ============================================================
# INKWELL STORY (original test story)
# ============================================================
h.setdefault("stories", [])

inkwell_chapters = [
    {
        "chapter_id": 1, "title": "The Glass Harmonica",
        "raw_text": "Mira Voss was 34 years old when she first heard the glass harmonica. It was a bitter autumn evening in the city of Verannis, and she was climbing the stairs to Dr. Elias Thorne's third-floor laboratory. The package had arrived that morning — wrapped in brown paper, no return address, tied with a faded blue ribbon. She had not opened it yet. The harmonica's tone cut through the rain like a blade. Mira froze on the landing. She had never heard anything like it — a sound that seemed to come from inside her own skull. Dr. Thorne's door was slightly ajar. She pushed it open and found him slumped over his desk, a glass harmonica still spinning on his finger. He was dead.",
        "ingested_at": now(), "author_id": "default", "story_name": "inkwell",
    },
    {
        "chapter_id": 2, "title": "The Second Note",
        "raw_text": "Detective Kaelen Ashford arrived at Dr. Thorne's laboratory within the hour. He was a tired man in a worn coat, and he had seen enough strange deaths to know that this one would haunt him. The glass harmonica sat on the desk like an accusation. 'Don't touch it,' he told Mira. 'This is evidence now.' Mira Voss was a researcher in acoustic archaeology — she studied ancient sound technologies. She told Kaelen that the harmonica was not an antique. 'This is a replica,' she said. 'Someone built this recently.' The detective looked at the body, then at the instrument, then at the rain streaming down the window. 'Who sent it to you?' he asked. 'I don't know,' Mira replied. 'But I think Dr. Thorne knew.'",
        "ingested_at": now(), "author_id": "default", "story_name": "inkwell",
    },
]
h.setdefault("chapters", []).extend(inkwell_chapters)

# ============================================================
# SAVE (only when run directly, not on import)
# ============================================================
if __name__ == "__main__":
    save(h, _history_path)
    print(f"Seeded {len(h['chapters'])} chapters, {len(h['entities'])} entities, {len(h['threads'])} threads, {len(h['contradictions'])} contradictions, {len(h['annotations'])} annotations, {len(h['reader_notes'])} reader_notes across {len(h['stories'])} stories")

import pandas as pd
import sqlite3
import os
import tempfile

def seed_database():
    """Reads data from a CSV and seeds the SQLite database used by the API."""
    
    # Define paths
    csv_path = 'datos_prueba.csv'
    # Use the same DB path logic as the API to ensure they match
    db_path = os.path.join(tempfile.gettempdir(), 'notavista_app.db')

    # Check if the CSV file exists
    if not os.path.exists(csv_path):
        print(f"Error: CSV file not found at '{os.path.abspath(csv_path)}'")
        print("Please ensure you are running this script from the project's root directory.")
        return

    print(f"Attempting to seed database at: {db_path}")

    try:
        # Read the data from the CSV file
        df = pd.read_csv(csv_path)
        print(f"Read {len(df)} rows from {csv_path}")

        # Connect to the SQLite database
        conn = sqlite3.connect(db_path)
        
        # Use pandas' to_sql to write the data
        # 'if_exists="replace"' will drop the table if it already exists and create a new one.
        # This is ideal for a seeding script to ensure a clean state.
        df.to_sql('grades', conn, if_exists='replace', index=False)

        conn.close()

        print("\nDatabase seeded successfully!")
        print(f"Total records inserted: {len(df)}")

    except Exception as e:
        print(f"\nAn error occurred during seeding: {e}")

if __name__ == '__main__':
    seed_database()

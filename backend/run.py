import uvicorn
import sys

if __name__ == "__main__":
    print("Starting AI Supervisor Console Backend...")
    try:
        uvicorn.run("backend.app.main:app", host="127.0.0.1", port=8000, reload=True)
    except KeyboardInterrupt:
        print("\nBackend stopped by user.")
    except Exception as e:
        print(f"Error starting server: {e}")
        sys.exit(1)

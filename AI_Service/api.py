import cv2
from dotenv import load_dotenv
import uvicorn
import numpy as np
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import os
from exceptions import DiagramProcessingError
from symbol_detector import SymbolDetector

from main import process_crochet_diagram

load_dotenv()

ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]

MODEL_PATH = "my_model/my_model.pt"

detector = SymbolDetector(model_path=MODEL_PATH)

app = FastAPI(title="Crochet Translator API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/translate")
async def translate_diagram(file: UploadFile = File(...)):
    """
    Przyjmuje obraz schematu i zwraca instrukcję.
    """
    if not (file.content_type or "").startswith("image/"):
        raise HTTPException(status_code=400, detail="The uploaded file is not an image.")

    # Odczyt pliku prosto do pamięci
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    arr = cv2.imdecode(nparr, cv2.IMREAD_COLOR)  if contents else None
    
    if arr is None:
        raise HTTPException(status_code=422, detail="Could not read the image.")

    # Uruchomienie pipeline'u
    try:
        instructions_dict = process_crochet_diagram(arr=arr, detector=detector, debug_mode=False)

        output_lines = []
        for row_data in instructions_dict.get("pattern", []):
            arrow = "→" if row_data["direction"] == "left-to-right" else "←"
            output_lines.append(f"R{row_data['row_id']} {arrow}: {row_data['text']}")
            
        final_text = "\n".join(output_lines)
        
        # Zwracamy obiekt JSON, z którego React wyciągnie sobie pole 'text'
        return {"status": "success", "text": final_text}
    
    except DiagramProcessingError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal analyzer error: {str(e)}")


if __name__ == "__main__":
    # Odpalanie serwera deweloperskiego na porcie 8000
    uvicorn.run(app, host="0.0.0.0", port=8000)
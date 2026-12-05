import os
import cv2
import numpy as np
from pathlib import Path
from ultralytics import YOLO
from model.crochet_symbol import CrochetSymbol, reset_symbol_ids

class SymbolDetector:
    def __init__(self, model_path: str = 'my_model/my_model.pt'):
        """
        Inicjalizuje detektor symboli z wykorzystaniem wytrenowanego modelu YOLO.
        :param model_path: Ścieżka do pliku z wagami modelu (.pt).
        """
        self.model_path = Path(model_path)
        if not self.model_path.exists():
            raise FileNotFoundError(f"Model file not found at {self.model_path}")
        
        self.model = YOLO(self.model_path, task='detect')
        self.labels = self.model.names

    def detect_symbols(self, image)-> list[CrochetSymbol]:
        """
        Detect symbols in the provided image using the YOLO model.
        :param image: Input image in which to detect symbols.
        :return: Detection results from the YOLO model.
        """
        min_thresh = 0.45
        reset_symbol_ids()

        if isinstance(image, (str, Path)):
            frame = cv2.imread(str(image))
            if frame is None:
                raise ValueError(f"Could not read image from {image}")
        elif isinstance(image, np.ndarray):
            frame = image
        else:
            raise TypeError("Input must be a file path or a numpy array representing an image.")

        results = self.model(frame, conf=min_thresh, verbose=False, imgsz=960, agnostic_nms=True)
        detections = results[0].boxes

        detected_objects = []

        for box in detections:
            xyxy = box.xyxy.cpu().numpy().squeeze()
            xmin, ymin, xmax, ymax = xyxy.astype(int)
            
            classidx = int(box.cls.item())
            classname = self.labels[classidx]
            conf = box.conf.item()

            symbol = CrochetSymbol(
                type=classname, 
                xmin=xmin, ymin=ymin, xmax=xmax, ymax=ymax, 
                confidence=round(float(conf), 2)
            )
            detected_objects.append(symbol)
                    
        return detected_objects
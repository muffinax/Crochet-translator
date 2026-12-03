import cv2
import numpy as np
from model.crochet_symbol import CrochetSymbol

class ImageProcessor:
    def __init__(self, default_max_size: int = 800):
        """
        Inicjalizuje moduł wstępnego przetwarzania obrazów i ekstrakcji cech symboli.
        :param default_max_size: Maksymalny rozmiar dłuższego boku obrazu przy skalowaniu.
        """
        self.default_max_size = default_max_size
    
    def sharpen(self, image: np.ndarray) -> np.ndarray:
        """
        Wyostrza obraz przy użyciu filtra splotowego w celu poprawy skuteczności detekcji.
        """
        kernel = np.array([[ 0, -1,  0],
                           [-1,  5, -1],
                           [ 0, -1,  0]])
        return cv2.filter2D(image, -1, kernel)
    
    def enhance_faint_lines(self, image: np.ndarray) -> np.ndarray:
        """
        Wzmacnia słabo widoczne linie schematu za pomocą progowania adaptacyjnego Gaussa.
        """
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY) if image.ndim == 3 else image
        
        # Umożliwia wyodrębnianie kształtów niezależnie od jasności tła
        thresh = cv2.adaptiveThreshold(
            gray, 
            255, 
            cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
            cv2.THRESH_BINARY, 
            11, 
            2
        )
        
        # Konwersja obrazu binarnego z powrotem do formatu 3-kanałowego BGR wymaganego przez YOLO
        return cv2.cvtColor(thresh, cv2.COLOR_GRAY2BGR)

    def get_bottom_binary(self, full_image: np.ndarray, symbol: CrochetSymbol):
        """
        Wyciąga dolną 1/3 wysokości symbolu i zwraca jej maskę binarną oraz współrzędne.
        """
        ymin, ymax = int(symbol.ymin), int(symbol.ymax)
        xmin, xmax = int(symbol.xmin), int(symbol.xmax)
        
        y_start = ymin + int(symbol.height * 0.66)
        
        roi = full_image[y_start:ymax, xmin:xmax]
        if roi.size == 0:
            return None, 0, 0

        gray = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY) if roi.ndim == 3 else roi
        _, binary = cv2.threshold(gray, 127, 255, cv2.THRESH_BINARY_INV | cv2.THRESH_OTSU)

        return binary, xmin, y_start

    def prepare_symbol(self, full_image: np.ndarray, symbol: CrochetSymbol, yframe: float = 0.1, xframe: float = 0.1):
        """
        Wycina obszar zainteresowania (ROI) wokół symbolu, dokonuje binaryzacji Otsu,
        izoluje największą składową spójną i usuwa szum operacjami morfologicznymi.
        """
        ypad = int((symbol.ymax - symbol.ymin) * yframe)
        xpad = int((symbol.xmax - symbol.xmin) * xframe)
        ymin, ymax = max(0, symbol.ymin - ypad), min(full_image.shape[0], symbol.ymax + ypad)
        xmin, xmax = max(0, symbol.xmin - xpad), min(full_image.shape[1], symbol.xmax + xpad)
        
        # Region of Interest - roi
        roi = full_image[ymin:ymax, xmin:xmax]
        if roi.size == 0:
            return None, 0, 0

        gray = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY) if roi.ndim == 3 else roi
        _, binary = cv2.threshold(gray, 127, 255, cv2.THRESH_BINARY_INV | cv2.THRESH_OTSU)

        num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(binary, connectivity=8)
        if num_labels <= 1:
            return None, 0, 0

        # Wybór największego obiektu w wycinku (głównego symbolu szydełkowego)
        largest_label = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])

        clean_binary = np.zeros_like(binary)
        clean_binary[labels == largest_label] = 255

        # Operacje morfologiczne usuwające drobne zakłócenia
        kernel = np.ones((2, 2), np.uint8)
        clean_binary = cv2.morphologyEx(clean_binary, cv2.MORPH_CLOSE, kernel)
        clean_binary = cv2.morphologyEx(clean_binary, cv2.MORPH_OPEN, kernel)

        return clean_binary, xmin, ymin
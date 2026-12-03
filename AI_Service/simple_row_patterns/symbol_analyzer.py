import numpy as np
from model.crochet_symbol import CrochetSymbol
from image_processor import ImageProcessor
from typing import List

SLIP_STITCH_TYPES = ("slip-stitch", "slip-stich")
NON_TALL_STITCH_TYPES = ("slip-stitch", "slip-stich", "single-crochet", "chain")

class SymbolAnalyzer:
    def __init__(self, full_image: np.ndarray):
        """
        Inicjalizuje analizator relacji przestrzennych pomiędzy symbolami.
        :param full_image: Pełny obraz schematu szydełkowego (BGR).
        """
        self.processor = ImageProcessor()
        self.full_image = full_image

    def lowest_point(self, symbol: CrochetSymbol) -> tuple[int, int] | None:
        """
        Wyznacza globalne współrzędne (x, y) najniższego punktu podstawy wysokiego słupka
        na podstawie jego oczyszczonej maski binarnej.
        """
        if symbol.type in ("chain", *SLIP_STITCH_TYPES):
            return None

        result = self.processor.prepare_symbol(self.full_image, symbol, yframe=-0.1, xframe=-0.1)
        if result[0] is None:
            return (int(symbol.cx), int(symbol.ymax))
            
        clean_binary, roi_xmin, roi_ymin = result
        y_coords, x_coords = np.nonzero(clean_binary)

        if len(y_coords) == 0:
            return (int(symbol.cx), int(symbol.ymax))
            
        # Wyznaczenie najniższego wiersza pikseli obiektu oraz jego środka w osi X
        bottom_y = np.max(y_coords)
        x_at_bottom = x_coords[y_coords == bottom_y]
        mid_x = int((np.min(x_at_bottom) + np.max(x_at_bottom)) / 2)

        global_x = mid_x + roi_xmin
        global_y = int(bottom_y) + roi_ymin
        
        return (global_x, global_y)

    def place_stitch(self, symbol: CrochetSymbol, symbols: List[CrochetSymbol])-> List[int]:
        """
        Wyszukuje symbol nadrzędny (rodzica) poniżej oczka ścisłego (slip-stitch).
        """
        if symbol.type not in SLIP_STITCH_TYPES:
            return []

        return self._find_parent(
            symbol=symbol, 
            symbols=symbols, 
            target_x=symbol.cx, 
            target_y=symbol.ymax,
            search_width=symbol.width * 0.75, 
            search_depth=symbol.height * 2.0
        )

    def place_scrochet(self, symbol: CrochetSymbol, symbols: List[CrochetSymbol]) -> List[int]:
        """
        Wyszukuje symbol nadrzędny (rodzica) poniżej półsłupka (single-crochet).
        """
        if symbol.type != "single-crochet":
            return []

        return self._find_parent(
            symbol=symbol, 
            symbols=symbols, 
            target_x=symbol.cx, 
            target_y=symbol.ymax, 
            search_width=symbol.width * 0.6, 
            search_depth=symbol.height * 1
        )

    def place_crochet(self, symbol: CrochetSymbol, symbols: List[CrochetSymbol]) -> List[int]:
        """
        Wyszukuje symbol nadrzędny dla wysokich słupków (np. double-crochet, treble-crochet),
        uwzględniając ich ewentualne pochylenie na podstawie najniższego punktu podstawy.
        """
        if symbol.type in NON_TALL_STITCH_TYPES:
            return []

        lowest_pt = self.lowest_point(symbol)
        if not lowest_pt:
            return []

        lowest_x, lowest_y = lowest_pt
        slant_distance = abs(lowest_x - symbol.cx)

        # Dla słupków pochylonych zawężamy szerokość poszukiwań wokół punktu podstawy
        if slant_distance < (symbol.width * 0.1):
            search_width = symbol.width * 0.5
        else:
            search_width = symbol.width * 0.25
        
        return self._find_parent(
            symbol = symbol, 
            symbols = symbols, 
            target_x = lowest_x,
            target_y = lowest_y, 
            search_width = search_width,
            search_depth = symbol.height * 1.25
        )

    def place_chain(self, symbol: CrochetSymbol, symbols: List[CrochetSymbol]) -> List[int]:
        """Łączy oczka łańcuszka w wyższych rzędach z najbliższymi sąsiadami po lewej i prawej stronie."""
        if symbol.type != "chain":
            return []

        if not getattr(symbol, 'connected_with', None):
            symbol.connected_with = []

        tolerance = int((symbol.height + symbol.width)/2)
        max_search_x = tolerance * 2.0
        
        left_candidates = []
        right_candidates = []
        has_left = False
        has_right = False

        # Sprawdzenie, czy połączenia poziome zostały już wcześniej zapisane
        for conn_id in symbol.connected_with:
            conn_sym = next((x for x in symbols if x.symbol_id == conn_id), None)
            if conn_sym:
                if conn_sym.cx < symbol.cx:
                    has_left = True
                else:
                    has_right = True

        if has_left and has_right:
            return symbol.connected_with

        is_horizontal = symbol.ratio < 1.0
        # y_factor = 0.55 if is_horizontal else 1.0

        for s in symbols:
            if s.symbol_id == symbol.symbol_id or s.symbol_id in symbol.connected_with:
                continue
                
            if s.type not in NON_TALL_STITCH_TYPES:
                upper_margin = symbol.height * 0.4
                lower_margin = s.height * 0.1
                y_match = (s.ymin - upper_margin <= symbol.cy <= s.ymin + lower_margin)
            elif s.type == "chain":
                y_match = abs(s.cy - symbol.cy) <= symbol.height * (0.85 if is_horizontal else 1.0)
            else:
                max_h = max(symbol.height, s.height)
                y_match = (
                    abs(s.cy - symbol.cy) <= max_h * 0.9
                    and symbol.cy <= s.ymax + symbol.height * 0.25
                )

            if not y_match or not getattr(s, 'is_connectable', True):
                continue

            if not has_left and s.cx < symbol.cx and (symbol.cx - s.xmax) < max_search_x:
                left_candidates.append(s)
            elif not has_right and s.cx > symbol.cx and (s.xmin - symbol.cx) < max_search_x:
                right_candidates.append(s)

        # LEFT SYMBOLS
        if left_candidates and not has_left:
            best_left = min(
                left_candidates,
                key=lambda s: (
                    (symbol.cx - s.cx) // 5,
                    0 if s.type == "chain" else 1,
                    symbol.cx - s.cx
                )
            )
            symbol.connected_with.append(best_left.symbol_id)
            if best_left.type == "chain":
                if not getattr(best_left, 'connected_with', None):
                    best_left.connected_with = []
                best_left.connected_with.append(symbol.symbol_id)

        # RIGHT SYMBOLS
        if right_candidates and not has_right:
            best_right = min(
                right_candidates,
                key=lambda s: (
                    (s.cx - symbol.cx) // 5,
                    0 if s.type == "chain" else 1,
                    s.cx - symbol.cx
                )
            )
            symbol.connected_with.append(best_right.symbol_id)
            if best_right.type == "chain":
                if not getattr(best_right, 'connected_with', None):
                    best_right.connected_with = []
                best_right.connected_with.append(symbol.symbol_id)

        return symbol.connected_with

    def _find_parent(
        self,
        symbol: CrochetSymbol,
        symbols: List[CrochetSymbol],
        target_x: float,
        target_y: float,
        search_width: float,
        search_depth: float
    ) -> List[int]:
        """
        Uniwersalna metoda wyszukująca symbol nadrzędny poniżej punktu (target_x, target_y).
        """
        y_tolerance = symbol.height * 0.25

        candidates = [
            s for s in symbols
            if s.symbol_id != symbol.symbol_id
            and getattr(s, 'is_connectable', True)
            and s.cy > symbol.cy
            and (target_y - y_tolerance) <= s.ymin <= (target_y + search_depth)
            and s.xmax >= target_x - search_width
            and s.xmin <= target_x + search_width
        ]
        
        if not candidates:
            return []

        best_candidate = min(
            candidates, 
            key=lambda s: (
                max(0, s.ymin - target_y) // max(5, symbol.height * 0.5),
                abs(s.cx - target_x), 
                s.ymin - target_y
            )
        )

        return [best_candidate.symbol_id]
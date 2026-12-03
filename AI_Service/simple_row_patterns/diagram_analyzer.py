from model.crochet_symbol import CrochetSymbol
from typing import List, Tuple
from simple_row_patterns.symbol_analyzer import SymbolAnalyzer, SLIP_STITCH_TYPES

import numpy as np

class DiagramAnalyzer:
    def __init__(self, image: np.array, tolerance: float = 1.0):
        """
        Inicjalizuje analizator struktury diagramu (rząd bazowy, oczka zwrotne i graf powiązań).
        :param image: Obraz schematu szydełkowego (BGR).
        :param tolerance: Mnożnik wysokości oczka używany jako tolerancja pionowa rzędu bazowego.
        """
        self.tolerance = tolerance
        self.symbol_analyzer = SymbolAnalyzer(image)

    def _find_first_row(self, symbols: List[CrochetSymbol]) -> List[CrochetSymbol]:
        """
        yszukuje poziomy łańcuszek bazowy (rząd 0) u dołu schematu.
        :param symbols: lista znalezionych symboli
        :return: lista symboli w pierwszym rzędzie
        """
        base_chains = [s for s in symbols if s.ratio < 1 and s.type == "chain" ] 
        if not base_chains:
            return []
            
        lowest_chain = max(base_chains, key=lambda s: s.cy)
        lowest_y = lowest_chain.cy
        
        avg_height = sum(s.height for s in base_chains) / len(base_chains)
        tolerance = avg_height * self.tolerance
        
        # Looking for chains in the same row within the tolerance
        first_row_symbols = [
            s for s in base_chains 
            if abs(s.cy - lowest_y) <= tolerance
        ]

        for s in first_row_symbols:
            s.is_base = True
        
        first_row_symbols.sort(key=lambda s: s.cx)
        return first_row_symbols 

    def prepare_base_symbols(
        self,
        symbols: List[CrochetSymbol]
    ) -> Tuple[List[CrochetSymbol], List[List[CrochetSymbol]]]:
        """
        Wyodrębnia rząd bazowy oraz pionowe grupy oczek zwrotnych na krawędziach rzędów.
        """
        base_row = self._find_first_row(symbols)
        if not base_row:
            return [], []

        xmin = min(s.xmax for s in base_row)
        xmax = max(s.xmin for s in base_row)

        edge_chains = [s for s in symbols if s.ratio > 1.1 and s.type == "chain" and (s.cx < xmin or s.cx > xmax)]
        edge_groups : List[List[CrochetSymbol]] = []

        if edge_chains:
            edge_chains.sort(key=lambda s: s.cy, reverse=True)
            current_group: List[CrochetSymbol] = []

            for chain in edge_chains:
                chain.is_base = True
                chain.is_connectable = False
                if not current_group:
                    current_group.append(chain)
                else:
                    last_chain = current_group[-1]
                    if chain.x_distance(last_chain) <= chain.width * 1.5:
                        current_group.append(chain)
                    else:
                        current_group[-1].is_connectable = True
                        edge_groups.append(current_group)
                        current_group = [chain]

            if current_group:
                current_group[-1].is_connectable = True
                edge_groups.append(current_group)

        return base_row, edge_groups

    def locate_symbols(self, symbols: List[CrochetSymbol]) -> List[CrochetSymbol]:
        """
        Wyznacza powiązania (connected_with) dla wszystkich symboli spoza szkieletu bazowego.
        """
        if not symbols:
            return []
        
        for symbol in symbols:
            if symbol.is_base == True:
                continue

            if symbol.type in SLIP_STITCH_TYPES:
                symbol.connected_with = self.symbol_analyzer.place_stitch(symbol, symbols)
            elif symbol.type == "single-crochet":
                symbol.connected_with = self.symbol_analyzer.place_scrochet(symbol, symbols)
            elif symbol.type == "chain":
                symbol.connected_with = self.symbol_analyzer.place_chain(symbol, symbols)
            else:
                symbol.connected_with = self.symbol_analyzer.place_crochet(symbol, symbols)

        return symbols
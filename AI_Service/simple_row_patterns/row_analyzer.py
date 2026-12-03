from model.crochet_symbol import CrochetSymbol
from model.row import Row, reset_row_ids
from typing import List

class RowAnalyzer:
    def build_rows(
        self,
        symbols: List[CrochetSymbol],
        base_row: List[CrochetSymbol],
        edge_groups: List[List[CrochetSymbol]]
    ) -> List[Row]:
        """
        Rekonstruuje strukturę rzędów schematu od dołu do góry (BFS),
        ustalając naprzemienny kierunek odczytu symboli.
        """
        if not base_row:
            return []

        reset_row_ids()
        rows: List[Row] = []
        
        # Inicjalizacja rzędu bazowego
        row_0 = Row(symbols=base_row, is_reading_from_left=True)
        rows.append(row_0)
        
        side_left = True
        if len(edge_groups) >= 2:
            if edge_groups[0][0].cx > edge_groups[1][0].cx:
                side_left = True
            else:
                side_left = False
        elif len(edge_groups) == 1:
            center_x = sum(s.cx for s in base_row) / len(base_row)
            side_left = edge_groups[0][0].cx < center_x

        for group in edge_groups:
            rows.append(Row(symbols=group, is_reading_from_left=side_left))
            side_left = not side_left

        symbol_row_map = {s.symbol_id: r.row_id for r in rows for s in r.symbols}
        unassigned = [s for s in symbols if s.symbol_id not in symbol_row_map]

        # Podział nieprzypisanych symboli na te ze znanymi powiązaniami oraz niepołączone ("sieroty")
        connected_queue = [s for s in unassigned if getattr(s, 'connected_with', [])]
        orphans = [s for s in unassigned if not getattr(s, 'connected_with', [])]

        # Propagacja przypisania do rzędów od dołu do góry (algorytm BFS)
        changed = True
        while connected_queue and changed:
            changed = False
            remaining = []

            for symbol in connected_queue:
                parents = getattr(symbol, 'connected_with', [])
                parent_rows = [symbol_row_map.get(p_id) for p_id in parents]
                
                if symbol.type == "chain":
                    known_rows = [pr for pr in parent_rows if pr is not None]
                    ready = len(known_rows) > 0
                    target_row_id = max(known_rows) if ready else None
                else:
                    ready = all(pr is not None for pr in parent_rows)
                    target_row_id = (max(parent_rows) + 1) if ready else None

                if ready and target_row_id is not None:
                    while len(rows) <= target_row_id:
                        last_side = rows[-1].is_reading_from_left
                        rows.append(Row(symbols=[], is_reading_from_left=not last_side))

                    rows[target_row_id].symbols.append(symbol)
                    symbol_row_map[symbol.symbol_id] = target_row_id
                    changed = True
                else:
                    remaining.append(symbol)

            connected_queue = remaining

        # Symbole z nierozwiązanymi cyklami powiązań trafiają do dopasowania geometrycznego
        orphans.extend(connected_queue)

        # Przypisanie niepołączonych symboli do rzędu najbliższego sąsiada w osi Y
        for symbol in orphans:
            assigned_symbols = [s for s in symbols if s.symbol_id in symbol_row_map]
            
            if assigned_symbols:
                closest_neighbor = min(
                    assigned_symbols,
                    key=lambda s: abs(s.cy - symbol.cy)
                )
                target_row_id = symbol_row_map[closest_neighbor.symbol_id]
                rows[target_row_id].symbols.append(symbol)
                symbol_row_map[symbol.symbol_id] = target_row_id
            else:
                rows[0].symbols.append(symbol)

        # Sortowanie symboli w każdym rzędzie zgodnie z kierunkiem szydełkowania
        for r in rows:
            base_syms = [s for s in r.symbols if getattr(s, 'is_base', False)]
            regular_syms = [s for s in r.symbols if not getattr(s, 'is_base', False)]

            regular_syms.sort(key=lambda s: s.cx, reverse=not r.is_reading_from_left)
            r.symbols = base_syms + regular_syms

        return rows
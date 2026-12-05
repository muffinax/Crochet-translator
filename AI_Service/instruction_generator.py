from typing import List, Dict, Any
from model.crochet_symbol import CrochetSymbol
from model.row import Row

SYMBOL_NAMES = {
    "chain": "ch",
    "slip-stitch": "sl st",
    "slip-stich": "sl st",
    "single-crochet": "sc",
    "half-double-crochet": "hdc",
    "double-crochet": "dc",
    "treble-crochet": "tr",
    "x-crochet": "xc",
}

class InstructionGenerator:
    def __init__(self):
        """
            Zamienia rzędy symboli na tekst, w trzech krokach:
              1. sąsiednie jednakowe symbole -> grupa ("3 ch"),
              2. powtarzające się ciągi grup -> powtórzenie ("(1 sc, 2 ch) x 4"),
              3. sklejenie całości w jeden napis dla rzędu.
            Kolejność symboli w rzędzie musi być już ustalona (robi to RowAnalyzer).
            """
        pass

    def generate_instructions(self, rows: List[Row]) -> Dict[str, Any]:
        """
        Zwraca słownik gotowy do zapisania jako JSON.
        """
        pattern = [self._describe_row(index, row) for index, row in enumerate(rows)]

        # Print to console for debugging
        print("\n--- GENERATED INSTRUCTIONS ---")
        for entry in pattern:
            arrow = "→" if entry["direction"] == "left-to-right" else "←"
            print(f"R{entry['row_id']} {arrow}: {entry['text']}")

        return {"pattern": pattern}

    def _describe_row(self, index: int, row: Row) -> Dict[str, Any]:
        is_base_row = index == 0

        #symbole is_base zapisujemy osobno
        if is_base_row:
            turning, stitches = [], row.symbols
        else:
            turning = [s for s in row.symbols if getattr(s, "is_base", False)]
            stitches = [s for s in row.symbols if not getattr(s, "is_base", False)]

        blocks = self._find_repeats(self._group_symbols(stitches))

        parts = []
        if turning:
            parts.append(f"{len(turning)} {self._name('chain')} (turning)")
        parts.extend(self._format_block(block) for block in blocks)

        text = ", ".join(parts) if parts else "(no symbols)"
        if is_base_row and parts:
            text = f"base chain: {text}"

        return {
            "row_id": row.row_id,
            "type": "base" if is_base_row else "regular",
            "direction": "left-to-right" if row.is_reading_from_left else "right-to-left",
            "turning_chains": len(turning),
            "blocks": blocks,
            "text": text,
        }

    def _group_symbols(self, symbols: List[CrochetSymbol]) -> List[Dict[str, Any]]:
        """[ch, ch, ch, dc] -> [{type: chain, count: 3}, {type: double-crochet, count: 1}]"""
        groups: List[Dict[str, Any]] = []
        for symbol in symbols:
            if groups and groups[-1]["type"] == symbol.type:
                groups[-1]["count"] += 1
            else:
                groups.append({"type": symbol.type, "count": 1})
        return groups

    def _find_repeats(self, groups: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Szuka powtórzenia, które obejmuje najwięcej grup - przy remisie wygrywa krótszy motyw
        : lista bloków {"repeat": ile razy, "sequence": [grupy]}
        """
        blocks = []
        start = 0

        while start < len(groups):
            best_length, best_repeat = 1, 1

            for length in range(1, (len(groups) - start) // 2 + 1):
                motif = groups[start:start + length]
                repeat = 1
                while groups[start + repeat * length:start + (repeat + 1) * length] == motif:
                    repeat += 1

                if repeat > 1 and (best_repeat == 1 or length * repeat > best_length * best_repeat):
                    best_length, best_repeat = length, repeat

            blocks.append({
                "repeat": best_repeat,
                "sequence": groups[start:start + best_length],
            })
            start += best_length * best_repeat

        return blocks

    # def _determine_insertion_points(self, pattern_blocks: List[Dict], previous_row: Row):
    #     """
    #     Określanie w jakie dokładnie miejsce jest wbite oczko
    #     """

    def _format_block(self, block: Dict[str, Any]) -> str:
        sequence = ", ".join(
            f"{group['count']} {self._name(group['type'])}" for group in block["sequence"]
        )
        if block["repeat"] > 1:
            return f"({sequence}) x {block['repeat']}"
        return sequence

    def _name(self, symbol_type: str) -> str:
        return SYMBOL_NAMES.get(symbol_type, symbol_type)
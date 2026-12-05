class DiagramProcessingError(Exception):
    """Bazowy wyjątek dla błędów analizy schematu szydełkowego."""


class NoSymbolsDetectedError(DiagramProcessingError):
    """Wyjątek rzucany, gdy model detekcji nie rozpoznał żadnych symboli na obrazie."""


class BaseRowNotFoundError(DiagramProcessingError):
    """Wyjątek rzucany, gdy nie udało się zidentyfikować łańcuszka bazowego (rzędu 0)."""
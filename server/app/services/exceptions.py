class TankValidationError(Exception):
    pass

class TankNameConflictError(Exception):
    pass

class SourceTankNotFoundError(Exception):
    pass

class DestinationTankNotFoundError(Exception):
    pass
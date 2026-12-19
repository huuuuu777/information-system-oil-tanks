from fastapi import FastAPI, exception_handlers
from app.routers import tanks
from app.services.exceptions import TankValidationError
from fastapi.responses import JSONResponse
from fastapi import HTTPException

app = FastAPI()

app.include_router(tanks.router)

@app.exception_handler(TankValidationError)
def exception_tankvalidation(request, exc):
    return JSONResponse(
        status_code=422,
        content={
            'detail': str(exc)
        }
    )
import type { Tank, TankForm } from "../types";

const API_URL =
    import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

async function handleResponse<T>(
    response: Response
): Promise<T> {
    if (!response.ok) {
        let message = `Ошибка сервера: ${response.status}`;

        try {
            const data = await response.json();

            if (typeof data.detail === "string") {
                message = data.detail;
            } else if (typeof data.message === "string") {
                message = data.message;
            }
        } catch {
            // Сервер мог вернуть не JSON
        }

        throw new Error(message);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    const text = await response.text();

    if (!text) {
        return undefined as T;
    }

    try {
        return JSON.parse(text) as T;
    } catch {
        throw new Error("Сервер вернул некорректный JSON");
    }
}


export async function getTanks(
    fuelType?: string,
    sort?: string
): Promise<Tank[]> {
    const params = new URLSearchParams();

    if (fuelType) {
        params.append("fuel_type", fuelType);
    }

    if (sort) {
        params.append("sort", sort);
    }

    const query = params.toString();

    const url = `${API_URL}/tanks${
        query ? `?${query}` : ""
    }`;

    const response = await fetch(url);

    return handleResponse<Tank[]>(response);
}


export async function getTank(
    id: number
): Promise<Tank> {
    const response = await fetch(
        `${API_URL}/tanks/${id}`
    );

    return handleResponse<Tank>(response);
}


export async function createTank(
    form: TankForm
): Promise<Tank> {
    const response = await fetch(
        `${API_URL}/tanks`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                name: form.name,
                measurement_date:
                    form.measurement_date,
                level_m: Number(form.level_m),
                fuel_type: form.fuel_type,
                fuel_volume: Number(
                    form.fuel_volume
                ),
            }),
        }
    );

    return handleResponse<Tank>(response);
}


export async function updateTank(
    id: number,
    form: TankForm
): Promise<Tank> {
    const response = await fetch(
        `${API_URL}/tanks/${id}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                name: form.name,
                measurement_date:
                    form.measurement_date,
                level_m: Number(form.level_m),
                fuel_type: form.fuel_type,
                fuel_volume: Number(
                    form.fuel_volume
                ),
            }),
        }
    );

    return handleResponse<Tank>(response);
}


export async function deleteTank(
    id: number
): Promise<void> {
    const response = await fetch(
        `${API_URL}/tanks/${id}`,
        {
            method: "DELETE",
        }
    );

    await handleResponse<{
        message: string;
    }>(response);
}


export { API_URL };
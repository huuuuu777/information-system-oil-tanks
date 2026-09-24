export interface Tank {
    id: number;
    name: string;
    measurement_date: string;
    level_m: number;
    fuel_type: string;
    fuel_volume: number;
}

export interface TankForm {
    name: string;
    measurement_date: string;
    level_m: string;
    fuel_type: string;
    fuel_volume: string;
}
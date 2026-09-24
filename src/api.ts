import axios from 'axios'
import type { Tank, TankForm } from './types'

export const API_URL = import.meta.env.VITE_API_URL || 'http://192.168.1.100:8000'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
})

export async function getTanks(fuelType?: string, sort?: string) {
  const response = await api.get<Tank[]>('/tanks', {
    params: {
      fuel_type: fuelType || undefined,
      sort: sort || undefined
    }
  })
  return response.data
}

export async function getTank(id: number) {
  const response = await api.get<Tank>(`/tanks/${id}`)
  return response.data
}

export async function createTank(form: TankForm) {
  const response = await api.post<Tank>('/tanks', {
    name: form.name,
    measurement_date: form.measurement_date,
    level_m: Number(form.level_m),
    fuel_type: form.fuel_type,
    fuel_volume: Number(form.fuel_volume)
  })
  return response.data
}

export async function updateTank(id: number, form: TankForm) {
  const response = await api.put<Tank>(`/tanks/${id}`, {
    name: form.name,
    measurement_date: form.measurement_date,
    level_m: Number(form.level_m),
    fuel_type: form.fuel_type,
    fuel_volume: Number(form.fuel_volume)
  })
  return response.data
}

export async function deleteTank(id: number) {
  return api.delete(`/tanks/${id}`)
}

export async function checkServer() {
  const response = await api.get('/')
  return response.data
}
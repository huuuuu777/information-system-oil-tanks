import { useEffect, useMemo, useState } from 'react'
import {
  Alert,
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  TextField,
  Toolbar,
  Tooltip,
  Typography
} from '@mui/material'
import {
  Add,
  Assessment,
  DeleteOutline,
  Edit,
  LocalGasStation,
  Refresh,
  Storage,
  Visibility
} from '@mui/icons-material'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis
} from 'recharts'
import { createTank, deleteTank, getTanks, updateTank } from './api'
import type { Tank, TankForm } from './types'

const emptyForm: TankForm = {
  name: '',
  measurement_date: new Date().toISOString().slice(0, 10),
  level_m: '',
  fuel_type: '',
  fuel_volume: ''
}

const fuelColors: Record<string, 'success' | 'warning' | 'info' | 'default'> = {
  'Бензин': 'success',
  'Дизельное топливо': 'warning',
  'Дизель': 'warning',
  'Мазут': 'info'
}

function App() {
  const [tanks, setTanks] = useState<Tank[]>([])
  const [loading, setLoading] = useState(true)
  const [serverError, setServerError] = useState('')
  const [fuelFilter, setFuelFilter] = useState('')
  const [sort, setSort] = useState('')
  const [search, setSearch] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selected, setSelected] = useState<Tank | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState<TankForm>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [snack, setSnack] = useState('')

  const loadTanks = async () => {
    setLoading(true)
    setServerError('')
    try {
      setTanks(await getTanks(fuelFilter, sort))
    } catch {
      setServerError('Не удалось подключиться к серверу. Проверь IP, порт 8000 и CORS.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTanks()
  }, [fuelFilter, sort])

  const fuelTypes = useMemo(
    () => [...new Set(tanks.map(t => t.fuel_type).filter(Boolean))],
    [tanks]
  )

  const filteredTanks = useMemo(() => {
    const value = search.trim().toLowerCase()
    if (!value) return tanks
    return tanks.filter(t =>
      [t.name, t.fuel_type, String(t.id)].some(x =>
        x.toLowerCase().includes(value)
      )
    )
  }, [tanks, search])

  const totalVolume = tanks.reduce((sum, t) => sum + t.fuel_volume, 0)
  const averageLevel = tanks.length
    ? tanks.reduce((sum, t) => sum + t.level_m, 0) / tanks.length
    : 0

  const openCreate = () => {
    setSelected(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  const openEdit = (tank: Tank) => {
    setSelected(tank)
    setForm({
      name: tank.name,
      measurement_date: tank.measurement_date,
      level_m: String(tank.level_m),
      fuel_type: tank.fuel_type,
      fuel_volume: String(tank.fuel_volume)
    })
    setDialogOpen(true)
  }

  const save = async () => {
    if (!form.name || !form.measurement_date || !form.level_m || !form.fuel_type || !form.fuel_volume) {
      setSnack('Заполни все поля')
      return
    }

    setSaving(true)
    try {
      if (selected) {
        await updateTank(selected.id, form)
        setSnack('Ёмкость обновлена')
      } else {
        await createTank(form)
        setSnack('Ёмкость добавлена')
      }
      setDialogOpen(false)
      await loadTanks()
    } catch {
      setSnack('Ошибка при сохранении')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (tank: Tank) => {
    if (!confirm(`Удалить ёмкость «${tank.name}»?`)) return
    try {
      await deleteTank(tank.id)
      setSnack('Ёмкость удалена')
      if (selected?.id === tank.id) {
        setSelected(null)
        setDrawerOpen(false)
      }
      await loadTanks()
    } catch {
      setSnack('Ошибка при удалении')
    }
  }

  return (
    <Box className="app">
      <AppBar position="fixed" elevation={0} className="topbar">
        <Toolbar>
          <LocalGasStation className="logo-icon" />
          <Typography variant="h6" fontWeight={800} sx={{ flexGrow: 1 }}>
            Нефтяные ёмкости
          </Typography>
          <Chip
            label={serverError ? 'Сервер недоступен' : 'Сервер подключён'}
            color={serverError ? 'error' : 'success'}
            variant="outlined"
            size="small"
          />
        </Toolbar>
      </AppBar>

      <Drawer variant="permanent" className="sidebar">
        <Toolbar />
        <Box sx={{ p: 2 }}>
          <Typography className="menu-caption">СИСТЕМА</Typography>
          <Button fullWidth startIcon={<Assessment />} className="menu-active">
            Обзор
          </Button>
          <Button fullWidth startIcon={<Storage />}>
            Ёмкости
          </Button>
        </Box>
      </Drawer>

      <Box component="main" className="content">
        <Box className="page-header">
          <Box>
            <Typography variant="h4" fontWeight={800}>
              Обзор
            </Typography>
            <Typography color="text.secondary">
              Мониторинг и управление нефтяными ёмкостями
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" startIcon={<Refresh />} onClick={loadTanks}>
              Обновить
            </Button>
            <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
              Добавить ёмкость
            </Button>
          </Stack>
        </Box>

        {serverError && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setServerError('')}>
            {serverError}
          </Alert>
        )}

        <Box className="stats-grid">
          <Card className="stat-card">
            <CardContent>
              <Typography color="text.secondary">Всего ёмкостей</Typography>
              <Typography variant="h3" fontWeight={800}>{tanks.length}</Typography>
              <Typography variant="body2" color="text.secondary">объектов в системе</Typography>
            </CardContent>
          </Card>
          <Card className="stat-card">
            <CardContent>
              <Typography color="text.secondary">Общий объём</Typography>
              <Typography variant="h3" fontWeight={800}>{totalVolume.toLocaleString('ru-RU')}</Typography>
              <Typography variant="body2" color="text.secondary">литров топлива</Typography>
            </CardContent>
          </Card>
          <Card className="stat-card">
            <CardContent>
              <Typography color="text.secondary">Средний уровень</Typography>
              <Typography variant="h3" fontWeight={800}>{averageLevel.toFixed(2)}</Typography>
              <Typography variant="body2" color="text.secondary">метров</Typography>
            </CardContent>
          </Card>
          <Card className="stat-card">
            <CardContent>
              <Typography color="text.secondary">Виды топлива</Typography>
              <Typography variant="h3" fontWeight={800}>{fuelTypes.length}</Typography>
              <Typography variant="body2" color="text.secondary">категорий</Typography>
            </CardContent>
          </Card>
        </Box>

        <Card className="chart-card">
          <CardContent>
            <Typography variant="h6" fontWeight={700}>Объём топлива по ёмкостям</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Данные получены непосредственно из API сервера
            </Typography>
            <Box sx={{ height: 270 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={tanks}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <ChartTooltip />
                  <Area type="monotone" dataKey="fuel_volume" name="Объём, л" />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>

        <Card className="table-card">
          <CardContent>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2 }}>
              <TextField
                fullWidth
                size="small"
                label="Поиск"
                placeholder="Название, ID или топливо"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <FormControl size="small" sx={{ minWidth: 190 }}>
                <InputLabel>Тип топлива</InputLabel>
                <Select
                  label="Тип топлива"
                  value={fuelFilter}
                  onChange={e => setFuelFilter(e.target.value)}
                >
                  <MenuItem value="">Все</MenuItem>
                  {fuelTypes.map(f => <MenuItem key={f} value={f}>{f}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 190 }}>
                <InputLabel>Сортировка</InputLabel>
                <Select
                  label="Сортировка"
                  value={sort}
                  onChange={e => setSort(e.target.value)}
                >
                  <MenuItem value="">По умолчанию</MenuItem>
                  <MenuItem value="fuel_volume">По объёму</MenuItem>
                </Select>
              </FormControl>
            </Stack>

            {loading ? (
              <Box className="loading"><CircularProgress /></Box>
            ) : (
              <Box className="tank-list">
                {filteredTanks.map(tank => (
                  <Box className="tank-row" key={tank.id}>
                    <Box className="tank-main">
                      <Box className="tank-number">{tank.id}</Box>
                      <Box>
                        <Typography fontWeight={700}>{tank.name}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Измерение: {tank.measurement_date}
                        </Typography>
                      </Box>
                    </Box>
                    <Box className="tank-value">
                      <Typography variant="body2" color="text.secondary">Уровень</Typography>
                      <Typography fontWeight={700}>{tank.level_m} м</Typography>
                    </Box>
                    <Box className="tank-value">
                      <Typography variant="body2" color="text.secondary">Объём</Typography>
                      <Typography fontWeight={700}>{tank.fuel_volume.toLocaleString('ru-RU')} л</Typography>
                    </Box>
                    <Chip
                      label={tank.fuel_type}
                      color={fuelColors[tank.fuel_type] || 'default'}
                      variant="outlined"
                    />
                    <Stack direction="row">
                      <Tooltip title="Просмотр">
                        <IconButton onClick={() => { setSelected(tank); setDrawerOpen(true) }}>
                          <Visibility />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Изменить">
                        <IconButton onClick={() => openEdit(tank)}>
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Удалить">
                        <IconButton color="error" onClick={() => remove(tank)}>
                          <DeleteOutline />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Box>
                ))}
                {!filteredTanks.length && (
                  <Box className="empty">
                    <Typography color="text.secondary">Ёмкости не найдены</Typography>
                  </Box>
                )}
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box className="details-drawer">
          {selected && (
            <>
              <Typography variant="h5" fontWeight={800}>{selected.name}</Typography>
              <Typography color="text.secondary">ID: {selected.id}</Typography>
              <Divider sx={{ my: 3 }} />
              <Typography className="detail-label">Тип топлива</Typography>
              <Typography variant="h6">{selected.fuel_type}</Typography>
              <Typography className="detail-label">Уровень</Typography>
              <Typography variant="h6">{selected.level_m} м</Typography>
              <Typography className="detail-label">Объём</Typography>
              <Typography variant="h6">{selected.fuel_volume.toLocaleString('ru-RU')} л</Typography>
              <Typography className="detail-label">Дата измерения</Typography>
              <Typography variant="h6">{selected.measurement_date}</Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 4 }}>
                <Button variant="contained" startIcon={<Edit />} onClick={() => {
                  setDrawerOpen(false)
                  openEdit(selected)
                }}>
                  Изменить
                </Button>
                <Button color="error" variant="outlined" startIcon={<DeleteOutline />} onClick={() => remove(selected)}>
                  Удалить
                </Button>
              </Stack>
            </>
          )}
        </Box>
      </Drawer>

      <Dialog open={dialogOpen} onClose={() => !saving && setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{selected ? 'Редактирование ёмкости' : 'Новая ёмкость'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Название"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              fullWidth
            />
            <TextField
              label="Дата измерения"
              type="date"
              value={form.measurement_date}
              onChange={e => setForm({ ...form, measurement_date: e.target.value })}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label="Уровень, м"
                type="number"
                value={form.level_m}
                onChange={e => setForm({ ...form, level_m: e.target.value })}
                fullWidth
              />
              <TextField
                label="Объём, л"
                type="number"
                value={form.fuel_volume}
                onChange={e => setForm({ ...form, fuel_volume: e.target.value })}
                fullWidth
              />
            </Stack>
            <TextField
              label="Вид топлива"
              value={form.fuel_type}
              onChange={e => setForm({ ...form, fuel_type: e.target.value })}
              placeholder="Например: Дизельное топливо"
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} disabled={saving}>Отмена</Button>
          <Button onClick={save} variant="contained" disabled={saving}>
            {saving ? 'Сохранение...' : 'Сохранить'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(snack)} autoHideDuration={3000} onClose={() => setSnack('')}>
        <Alert severity="info" variant="filled">{snack}</Alert>
      </Snackbar>
    </Box>
  )
}

export default App
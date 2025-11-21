import { DoctorsApi } from './doctors'

// Типы для поиска
export interface SearchDoctor {
  doctor_id: number;
  full_name: string;
  specialty: string;
  specialty_id: number;
  clinic_id: number;
  clinic_name: string;
  experience_years: number;
  rating: number;
  cabinet: string;
  education: string;
  certificates: string;
  schedule_string?: string;
}

export interface SearchResponse {
  doctors: SearchDoctor[];
  total: number;
  search_query: string;
}

// Функция поиска врачей
export async function searchDoctors(query: string, clinicId?: number | string): Promise<SearchDoctor[]> {
  try {
    const params: Record<string, any> = { search: query };
    
    if (clinicId) {
      params.clinic_id = String(clinicId);
    } else {
      params.clinic_id = '3';
    }
    
    // Используем DoctorsApi вместо SearchApi
    const response = await DoctorsApi('', params, 'GET');
    
    // Обрабатываем ответ от API докторов
    const payload = response?.data ?? response;
    
    // API докторов возвращает структуру: payload.data.doctors
    let doctors: any[] = [];
    if (payload && payload.data && payload.data.doctors && Array.isArray(payload.data.doctors)) {
      doctors = payload.data.doctors;
    } else if (payload && payload.doctors && Array.isArray(payload.doctors)) {
      doctors = payload.doctors;
    } else if (Array.isArray(payload)) {
      doctors = payload;
    }
    
    // Преобразуем Doctor[] в SearchDoctor[]
    return doctors.map((doctor: any) => ({
      doctor_id: parseInt(doctor.id || doctor.doctor_id || '0'),
      full_name: doctor.full_name || '',
      specialty: doctor.specialty || (doctor.specialties && doctor.specialties.length > 0 
        ? doctor.specialties[0]?.specialty?.name || ''
        : ''),
      specialty_id: doctor.specialties && doctor.specialties.length > 0
        ? parseInt(doctor.specialties[0]?.specialty?.id || '0')
        : 0,
      clinic_id: parseInt(doctor.clinic_id || '0'),
      clinic_name: doctor.clinic_info?.name || doctor.clinic_name || '',
      experience_years: doctor.experience_years || 0,
      rating: 0, // API докторов не возвращает рейтинг
      cabinet: doctor.cabinet || '',
      education: doctor.education || '',
      certificates: '',
      schedule_string: doctor.schedule_string || (doctor.schedules && doctor.schedules.length > 0 
        ? doctor.schedules.map((s: any) => s.schedule_string).join('; ')
        : '')
    }));
  } catch (error) {
    throw error;
  }
}

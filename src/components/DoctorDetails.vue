<template>
  <a-modal
    v-model:open="isVisible"
    width="900px"
    centered
    :footer="null"
    :wrap-class-name="'doctor-details-modal'"
    class="doctor-details-modal"
    :styles="{ body: { padding: '24px', maxHeight: '85vh', overflowY: 'auto' } }"
    @cancel="handleClose"
    @update:open="(val: boolean) => emit('update:visible', val)"
  >
    <div class="doctor-details-content p-10">
      <!-- Заголовок -->
     
      <!-- Основная информация о враче -->
      <div v-if="doctor" class="space-y-6">
        <!-- ФИО и специальность -->
        <div class="text-center mb-6 text-xl font-bold text-[#11AE78]">
        {{ doctor.specialty }}
      </div>

        <div class="bg-[#E8F4F2] rounded-lg p-4">
          <div class="text-xl font-bold text-gray-800 mb-2">
            {{ doctor.full_name }}
          </div>
      <span>{{ $t('how_to_get_appointment') }}</span>
        </div>

        <!-- Детальная информация -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Кабинет -->
          <div v-if="doctor.cabinet" class="info-item">
            <div class="info-label">{{ $t('doctors_table_headers.cabinet') }}:</div>
            <div class="info-value">{{ doctor.cabinet }}</div>
          </div>

          <!-- Опыт работы -->
          <div v-if="doctor.experience_years" class="info-item">
            <div class="info-label">{{ $t('experience_years') }}:</div>
            <div class="info-value">{{ doctor.experience_years }} {{ $t('years') }}</div>
          </div>

          <!-- Категория/Степень -->
          <div v-if="'category_degree' in doctor && doctor.category_degree" class="info-item">
            <div class="info-label">{{ $t('category_degree') }}:</div>
            <div class="info-value">{{ doctor.category_degree }}</div>
          </div>

          <!-- Образование -->
          <div v-if="doctor.education" class="info-item">
            <div class="info-label">{{ $t('education') }}:</div>
            <div class="info-value">{{ doctor.education }}</div>
          </div>

          <!-- Телефон -->
          <div v-if="'phone' in doctor && doctor.phone" class="info-item">
            <div class="info-label">{{ $t('phone') }}:</div>
            <div class="info-value">{{ doctor.phone }}</div>
          </div>

          <!-- Участок -->
          <div v-if="'area' in doctor && doctor.area" class="info-item">
            <div class="info-label">{{ $t('area') }}:</div>
            <div class="info-value">{{ doctor.area }}</div>
          </div>

          <!-- Выезд на дом -->
          <div v-if="'house_calls' in doctor && doctor.house_calls !== undefined" class="info-item">
            <div class="info-label">{{ $t('house_calls') }}:</div>
            <div class="info-value">
              {{ doctor.house_calls ? $t('yes') : $t('no') }}
            </div>
          </div>
        </div>

        <!-- Расписание -->
        <div v-if="doctor.schedule_string" class="info-section">
          <div class="info-label mb-2">{{ $t('doctors_table_headers.working_hours') }}:</div>
          <div class="info-value bg-white p-3 rounded border border-gray-200">
            {{ doctor.schedule_string }}
          </div>
        </div>

       

        <!-- Услуги -->
        <div v-if="'services' in doctor && doctor.services && doctor.services.length > 0" class="info-section">
          <div class="info-label mb-2">{{ $t('services') }}:</div>
          <div class="space-y-2">
            <div 
              v-for="(service, index) in doctor.services" 
              :key="index"
              class="bg-white p-3 rounded border border-gray-200"
            >
              <div class="font-semibold text-gray-800">
                {{ service.clinic_service?.service?.name || service.clinic_service?.service?.name_kz }}
              </div>
              <div v-if="service.clinic_service?.service?.description" class="text-sm text-gray-600 mt-1">
                {{ service.clinic_service.service.description }}
              </div>
              <div v-if="service.clinic_service?.clinic_price" class="text-sm text-[#11AE78] font-semibold mt-2">
                {{ $t('cost') }}: {{ service.clinic_service.clinic_price }} ₸
              </div>
              <div v-if="service.clinic_service?.clinic_duration_minutes" class="text-xs text-gray-500 mt-1">
                {{ $t('duration') }} {{ service.clinic_service.clinic_duration_minutes }} {{ $t('minutes') }}
              </div>
            </div>
          </div>
        </div>

        <!-- Отделения -->
        <div v-if="'departments' in doctor && doctor.departments && doctor.departments.length > 0" class="info-section">
          <div class="info-label mb-2">{{ $t('departments') }}:</div>
          <div class="space-y-2">
            <div 
              v-for="(dept, index) in doctor.departments" 
              :key="index"
              class="bg-white p-3 rounded border border-gray-200"
            >
              <div class="font-semibold text-gray-800">
                {{ dept.department?.shared_department?.name || dept.department?.shared_department?.name_kz }}
              </div>
              <div v-if="dept.department?.description" class="text-sm text-gray-600 mt-1">
                {{ dept.department.description }}
              </div>
              <div v-if="dept.department?.phone_number" class="text-sm text-gray-600 mt-1">
                {{ $t('phone') }}: {{ dept.department.phone_number }}
              </div>
            </div>
          </div>
        </div>

        <!-- Клиника -->
        <div v-if="'clinic_info' in doctor && doctor.clinic_info" class="info-section">
          <div class="info-label mb-2">{{ $t('clinic') }}:</div>
          <div class="bg-white p-3 rounded border border-gray-200">
            <div class="font-semibold text-gray-800">{{ doctor.clinic_info.name }}</div>
            <div v-if="doctor.clinic_info.address" class="text-sm text-gray-600 mt-1">
              {{ doctor.clinic_info.address }}
            </div>
          </div>
        </div>
        <!-- Клиника для SearchDoctor -->
        <div v-else-if="'clinic_name' in doctor && doctor.clinic_name" class="info-section">
          <div class="info-label mb-2">{{ $t('clinic') }}:</div>
          <div class="bg-white p-3 rounded border border-gray-200">
            <div class="font-semibold text-gray-800">{{ doctor.clinic_name }}</div>
          </div>
        </div>

        <!-- Заметки -->
        <div v-if="'notes' in doctor && doctor.notes" class="info-section">
          <div class="info-label mb-2">{{ $t('notes') }}:</div>
          <div class="bg-white p-3 rounded border border-gray-200 text-gray-700">
            {{ doctor.notes }}
          </div>
        </div>

        <!-- Сертификаты (для SearchDoctor) -->
        <div v-if="'certificates' in doctor && doctor.certificates" class="info-section">
          <div class="info-label mb-2">{{ $t('certificates') }}:</div>
          <div class="bg-white p-3 rounded border border-gray-200 text-gray-700">
            {{ doctor.certificates }}
          </div>
        </div>

        <!-- Рейтинг (для SearchDoctor) -->
        <div v-if="'rating' in doctor && doctor.rating" class="info-section">
          <div class="info-label mb-2">{{ $t('rating') }}:</div>
          <div class="info-value">
            {{ doctor.rating }}/5
          </div>
        </div>
      </div>

      <!-- Кнопка закрытия -->
      <div class="mt-6 text-center">
        <a-button 
          type="primary" 
          @click="handleClose"
          class="close-btn"
          style="background-color: #11AE78; border-color: #11AE78;"
        >
          {{ $t('close') }}
        </a-button>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Doctor } from '../api/doctors';
import type { SearchDoctor } from '../api/search';

const props = defineProps<{
  visible: boolean;
  doctor: Doctor | SearchDoctor | null;
}>();

const emit = defineEmits<{
  'update:visible': [value: boolean];
  'close': [];
}>();

const isVisible = computed({
  get: () => props.visible,
  set: (val: boolean) => emit('update:visible', val)
});

const handleClose = () => {
  emit('update:visible', false);
  emit('close');
};
</script>

<style scoped>
.doctor-details-content {
  color: #333;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-weight: 600;
  color: #666;
  font-size: 14px;
}

.info-value {
  color: #333;
  font-size: 16px;
}

.info-section {
  margin-top: 16px;
}

.close-btn {
  min-width: 120px;
  height: 40px;
  font-size: 16px;
  font-weight: 600;
}

.close-btn:hover {
  background-color: #0E9A6A !important;
  border-color: #0E9A6A !important;
}

/* Стили для модального окна */
:deep(.doctor-details-modal .ant-modal-content) {
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
}

:deep(.doctor-details-modal .ant-modal-body) {
  padding: 24px;
}
</style>
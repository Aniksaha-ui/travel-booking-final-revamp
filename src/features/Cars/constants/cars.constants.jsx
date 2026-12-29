import { buildAssetUrl } from '../../Packages/utils/packageUtils'

export const CARS_PAGE_COPY = {
  newButtonLabel: 'Add Car',
  searchPlaceholder: 'Search by name, registration, type, or location',
  subtitle: 'Add one record for each real car. Customers can book an active car for the days it is free.',
  title: 'Cars',
}

const toOptions = (labels) => labels.map((label) => ({ value: label, label }))

const yesNoOptions = [
  { value: '1', label: 'Yes' },
  { value: '0', label: 'No' },
]

export const carFields = [
  { name: 'name', label: 'Car Name', placeholder: 'Toyota Noah 2020', rules: { required: 'Car name is required.' } },
  {
    name: 'registration_no',
    label: 'Registration No',
    placeholder: 'DHAKA METRO-GA 11-2233',
    rules: { required: 'Registration number is required.' },
  },
  {
    name: 'car_type',
    label: 'Car Type',
    type: 'select',
    options: toOptions(['Sedan', 'SUV', 'Microbus', 'Hatchback', 'Pickup', 'Luxury']),
    rules: { required: 'Car type is required.' },
  },
  {
    name: 'seats',
    label: 'Seats',
    type: 'number',
    rules: { required: 'Seats is required.', min: { value: 1, message: 'Seats must be greater than 0.' } },
  },
  {
    name: 'transmission',
    label: 'Transmission',
    type: 'select',
    defaultValue: 'automatic',
    options: [
      { value: 'automatic', label: 'Automatic' },
      { value: 'manual', label: 'Manual' },
    ],
    rules: { required: 'Transmission is required.' },
  },
  {
    name: 'with_driver',
    label: 'Driver Included',
    type: 'select',
    defaultValue: '1',
    options: yesNoOptions,
    rules: { required: 'Select if a driver is included.' },
  },
  { name: 'location', label: 'Location', placeholder: 'Dhaka', rules: { required: 'Location is required.' } },
  {
    name: 'price_per_day',
    label: 'Price Per Day (BDT)',
    type: 'number',
    rules: { required: 'Price is required.', min: { value: 1, message: 'Price must be greater than 0.' } },
  },
  {
    name: 'is_active',
    label: 'Active',
    type: 'select',
    defaultValue: '1',
    options: yesNoOptions,
    rules: { required: 'Select if customers can book this car.' },
  },
  { name: 'image', label: 'Image', type: 'file', accept: '.png,.jpg,.jpeg,.webp' },
  { name: 'description', label: 'Description', type: 'textarea', placeholder: 'AC, luggage space, fuel policy...' },
]

export const toCarFormData = (values) => {
  const formData = new FormData()

  carFields.forEach(({ name, type }) => {
    if (type !== 'file') {
      formData.append(name, values[name])
    } else if (values[name]?.[0]) {
      formData.append(name, values[name][0])
    }
  })

  return formData
}

export const carColumns = [
  {
    id: 'name',
    label: 'Car',
    width: '280px',
    render: (car) => (
      <div className="flex items-center gap-3">
        {car.image ? (
          <img src={buildAssetUrl(car.image)} alt="" className="h-10 w-14 shrink-0 rounded-lg object-cover" />
        ) : null}
        <div>
          <div className="font-semibold text-slate-900">{car.name}</div>
          <div className="font-mono text-xs text-slate-500">{car.registration_no}</div>
        </div>
      </div>
    ),
  },
  { id: 'car_type', label: 'Type', width: '120px' },
  { id: 'seats', label: 'Seats', width: '80px' },
  { id: 'with_driver', label: 'Driver', width: '90px', render: (car) => (Number(car.with_driver) ? 'Yes' : 'No') },
  { id: 'location', label: 'Location', width: '140px' },
  {
    id: 'price_per_day',
    label: 'Price / Day',
    width: '130px',
    render: (car) => `BDT ${Number(car.price_per_day).toLocaleString('en-US')}`,
  },
  {
    id: 'is_active',
    label: 'Status',
    width: '110px',
    render: (car) => {
      const status = Number(car.is_active) ? 'active' : 'inactive'
      return <span className={`routes-status routes-status--${status}`}>{status}</span>
    },
  },
]

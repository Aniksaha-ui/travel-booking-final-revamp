import { Car } from 'lucide-react'
import ResourceCrudPage from '../../../components/crud/ResourceCrudPage'
import useResourceCrud from '../../../hooks/useResourceCrud'
import { CARS_PAGE_COPY, carColumns, carFields, toCarFormData } from '../constants/cars.constants.jsx'
import { carsApi } from '../service/carsService'

export default function CarsPage() {
  const apiState = useResourceCrud({ api: carsApi, resourceName: 'Car' })

  return (
    <ResourceCrudPage
      apiState={apiState}
      columns={carColumns}
      fields={carFields}
      formatSubmitValues={toCarFormData}
      icon={Car}
      {...CARS_PAGE_COPY}
    />
  )
}

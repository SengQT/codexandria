import { Counter } from '../components/counter'
import { greeting } from '../lib/greeting'

export default function Page() {
  return (
    <main>
      <h1>{greeting('{{name}}')}</h1>
      <Counter />
    </main>
  )
}

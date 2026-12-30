import { BellRing, FileSearch, Network, RadioTower } from 'lucide-react'
import { SiGrafana, SiPandas, SiPrometheus, SiPython, SiPytorch } from 'react-icons/si'

const groups = [
  ['Network forensics', [
    ['PCAP analysis', FileSearch], ['Scapy', RadioTower], ['Flow correlation', Network],
  ]],
  ['Data analysis', [
    ['Python', SiPython], ['pandas', SiPandas], ['PyTorch', SiPytorch],
  ]],
  ['Monitoring & alerts', [
    ['Prometheus', SiPrometheus], ['Grafana', SiGrafana], ['Alertmanager', BellRing],
  ]],
]

export default function Skills() {
  return (
    <section className="content-section" id="skills" tabIndex={-1} aria-labelledby="skills-title">
      <h2 id="skills-title" data-reveal>Security toolkit<span>.</span></h2>
      <div className="skills-grid grid md:grid-cols-3">
        {groups.map(([group, tools], index) => (
          <div key={group} data-reveal style={{ '--delay': index * 90 + 'ms' }}>
            <h3>{group}</h3>
            <ul>
              {tools.map(([name, Icon]) => (
                <li key={name} className="flex items-center gap-4">
                  <Icon size={21} aria-hidden="true" /> {name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

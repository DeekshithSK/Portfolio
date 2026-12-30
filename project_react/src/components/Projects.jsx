import { useState } from 'react'
import { ArrowUpRight, Plus } from 'lucide-react'
import { SiGithub } from 'react-icons/si'
import { github, projects } from '../portfolio'

function Project({ project, index }) {
  const [expanded, setExpanded] = useState(index === 0)
  const { name, category, repo, description, stack } = project
  return (
    <article className="project" data-reveal>
      <h3>
        <button aria-expanded={expanded} aria-controls={repo} onClick={() => setExpanded(!expanded)}>
          <span className="project-index mono">0{index + 1}</span>
          <span className="project-title">{name}</span>
          <span className="category">{category}</span>
          <span className="expand-icon"><Plus size={20} /></span>
        </button>
      </h3>
      <div id={repo} className="project-details" inert={!expanded} aria-hidden={!expanded}>
        <div className="overflow-hidden">
          <div className="project-content">
            <p>{description}</p>
            <ul className="stack flex flex-wrap gap-2" aria-label="Tools">
              {stack.map(tool => <li key={tool}>{tool}</li>)}
            </ul>
            <a className="inline-link" href={github + '/' + repo} target="_blank" rel="noreferrer">
              <SiGithub size={17} /> View on GitHub <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function Projects() {
  return (
    <section id="projects" tabIndex={-1} className="content-section" aria-labelledby="projects-title">
      <h2 className="project-heading" id="projects-title" data-reveal>Security projects<span>.</span></h2>
      {projects.map((project, index) => <Project key={project.repo} project={project} index={index} />)}
    </section>
  )
}

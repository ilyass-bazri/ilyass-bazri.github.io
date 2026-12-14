// Interface words only. Every fact comes from src/data/*.json (synced from project-facts).
export const ui = {
  fr: {
    htmlLang: 'fr',
    home: '/',
    projectPath: (slug) => `/projets/${slug}/`,
    other: { lang: 'en', label: 'EN', name: 'English' },
    nav: { projects: 'Projets', skills: 'Compétences', path: 'Parcours', contact: 'Contact' },
    skip: 'Aller au contenu',
    theme: 'Changer de thème (clair / sombre)',
    hero: { target: 'Recherche', available: 'Disponibilité', cities: 'Villes', or: ' ou ', seeProjects: 'Voir les projets', contactMe: 'Me contacter', cv: 'Télécharger mon CV', cvFile: '/CV_Ilyass_Bazri_FR.pdf',
      device: { keyboard: 'Mes 5 compétences principales', tip: 'Appuyez sur une touche pour voir les projets qui utilisent cette compétence.', project: 'projet', projects: 'projets' } },
    projects: {
      title: 'Projets',
      intro: "Choisissez un projet pour voir son architecture. Cliquez sur un bloc pour savoir ce qu'il fait.",
      hint: 'Les points jaunes montrent le sens des données.',
      pick: 'Cliquez sur un bloc du schéma.',
      list: 'Projets',
      diagram: "Schéma d'architecture",
      code: 'Voir le code sur GitHub',
      details: 'Voir la page du projet',
      back: 'Retour aux projets',
      others: 'Autres projets', group: 'Projet de groupe', screenshots: 'Captures', close: 'Fermer',
    },
    skills: { title: 'Compétences', top: 'Les 5 principales', more: 'Aussi',
      intro: 'Mes 5 compétences principales, reliées aux projets où je les ai utilisées.',
      project: 'projet', projects: 'projets', usedIn: 'Utilisé dans', yes: 'Utilisé', no: 'Non utilisé',
      groups: { back: 'Back-end', front: 'Front-end et mobile', tools: 'Outils et méthodes' },
      languages: 'Langues', cefr: 'Niveaux du Cadre européen (CECR).' },
    path: { title: 'Parcours', education: 'Formation', experience: 'Expérience', seeProject: 'Voir le projet' },
    contact: {
      title: 'Contact',
      email: 'Email', location: 'Localisation',
      write: 'Écrire un email', open: 'Ouvrir', copy: "Copier l'adresse", copied: 'Email copié', copyFailed: "Copie impossible : sélectionnez l'adresse à la main",
      console: "Mon profil sous forme d'API",
    },
    footer: 'Contenu tiré de mes fiches projet, synchronisé avec mon CV et LinkedIn.',
    notFound: { title: 'Page introuvable', text: "Cette page n'existe pas.", back: "Retour à l'accueil" },
    metaDesc: (p) => `${p.name} — ${p.target.fr}. Projets, architectures et contact.`,
  },
  en: {
    htmlLang: 'en',
    home: '/en/',
    projectPath: (slug) => `/en/projects/${slug}/`,
    other: { lang: 'fr', label: 'FR', name: 'Français' },
    nav: { projects: 'Projects', skills: 'Skills', path: 'Background', contact: 'Contact' },
    skip: 'Skip to content',
    theme: 'Switch theme (light / dark)',
    hero: { target: 'Looking for', available: 'Availability', cities: 'Cities', or: ' or ', seeProjects: 'See the projects', contactMe: 'Contact me', cv: 'Download my CV', cvFile: '/CV_Ilyass_Bazri_EN.pdf',
      device: { keyboard: 'My top 5 skills', tip: 'Press a key to see the projects that use this skill.', project: 'project', projects: 'projects' } },
    projects: {
      title: 'Projects',
      intro: 'Pick a project to see its architecture. Click a box to see what it does.',
      hint: 'The yellow dots show which way the data flows.',
      pick: 'Click a box in the diagram.',
      list: 'Projects',
      diagram: 'Architecture diagram',
      code: 'View the code on GitHub',
      details: 'Open the project page',
      back: 'Back to projects',
      others: 'Other projects', group: 'Group project', screenshots: 'Screenshots', close: 'Close',
    },
    skills: { title: 'Skills', top: 'Top 5', more: 'Also',
      intro: 'My top 5 skills, linked to the projects where I used them.',
      project: 'project', projects: 'projects', usedIn: 'Used in', yes: 'Used', no: 'Not used',
      groups: { back: 'Back-end', front: 'Front-end and mobile', tools: 'Tools and methods' },
      languages: 'Languages', cefr: 'Common European Framework (CEFR) levels.' },
    path: { title: 'Background', education: 'Education', experience: 'Experience', seeProject: 'See the project' },
    contact: {
      title: 'Contact',
      email: 'Email', location: 'Location',
      write: 'Send an email', open: 'Open', copy: 'Copy address', copied: 'Email copied', copyFailed: 'Copy failed: select the address by hand',
      console: 'My profile as an API',
    },
    footer: 'Content taken from my project fact sheets, kept in sync with my CV and LinkedIn.',
    notFound: { title: 'Page not found', text: 'This page does not exist.', back: 'Back to home' },
    metaDesc: (p) => `${p.name} — ${p.target.en}. Projects, architectures and contact.`,
  },
};

// Big Data style switch: a repo link only exists after its publicFrom date (checked at build time).
export function repoUrl(project, githubUser, now = new Date()) {
  if (!project.repo) return null;
  if (project.publicFrom && now < new Date(project.publicFrom)) return null;
  return `https://github.com/${githubUser}/${project.repo}`;
}

// What the browser receives: the finished link only, never the raw repo name or its date.
export function forBrowser(project, githubUser, detailHref) {
  const { repo, publicFrom, images, ...rest } = project;
  return { ...rest, repoHref: repoUrl(project, githubUser), detailHref };
}

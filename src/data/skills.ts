interface Skill {
  name: string;
  icon: string;
  // Brand colour. Leave it out for black or very dark brand marks, so the
  // icon uses the theme's text colour and stays visible in dark mode.
  color?: string;
}

// The grid has 4 columns, so every group is a multiple of 4 tiles and starts
// on a new row. Groups go from most to least in demand for SDE/AI roles, and
// tiles within a group are ordered by popularity (GitHub Octoverse and
// Stack Overflow Developer Survey 2026).
export const skills: Skill[] = [
  // Languages
  { name: 'TypeScript', icon: 'SiTypescript', color: '#3178C6' },
  { name: 'Python', icon: 'SiPython', color: '#3776AB' },
  { name: 'JavaScript', icon: 'SiJavascript', color: '#F7DF1E' },
  { name: 'Java', icon: 'DiJava', color: '#5382A1' },
  { name: 'C#', icon: 'PiFileCSharp', color: '#239120' },
  { name: 'C/C++', icon: 'SiCplusplus', color: '#00599C' },
  { name: 'Rust', icon: 'SiRust' },
  { name: 'HTML/CSS', icon: 'SiHtml5', color: '#E34F26' },

  // AI & ML
  { name: 'Claude', icon: 'SiClaude', color: '#D97757' },
  { name: 'OpenAI', icon: 'SiOpenai' },
  { name: 'Gemini', icon: 'SiGooglegemini', color: '#4285F4' },
  { name: 'PyTorch', icon: 'SiPytorch', color: '#EE4C2C' },
  { name: 'LangChain', icon: 'SiLangchain' },
  { name: 'TensorFlow', icon: 'SiTensorflow', color: '#FF6F00' },
  { name: 'Pandas', icon: 'SiPandas', color: '#E70488' },
  { name: 'NumPy', icon: 'SiNumpy', color: '#4DABCF' },

  // Cloud & data
  { name: 'AWS', icon: 'FaAws', color: '#FF9900' },
  { name: 'PostgreSQL', icon: 'SiPostgresql', color: '#4169E1' },
  { name: 'MySQL', icon: 'SiMysql', color: '#4479A1' },
  { name: 'MongoDB', icon: 'SiMongodb', color: '#47A248' },
  { name: 'DynamoDB', icon: 'SiAmazondynamodb', color: '#4053D6' },
  { name: 'Spark', icon: 'SiApachespark', color: '#E25A1C' },
  { name: 'OpenSearch', icon: 'SiOpensearch', color: '#005EB8' },
  { name: 'SQS', icon: 'SiAmazonsqs', color: '#FF4F8B' },

  // Frameworks
  { name: 'React', icon: 'SiReact', color: '#61DAFB' },
  { name: 'Node.js', icon: 'SiNodedotjs', color: '#339933' },
  { name: 'Next.js', icon: 'SiNextdotjs' },
  { name: '.NET', icon: 'SiDotnet', color: '#512BD4' },

  // DevOps & tools
  { name: 'Git', icon: 'SiGit', color: '#F05032' },
  { name: 'Docker', icon: 'SiDocker', color: '#2496ED' },
  { name: 'Linux', icon: 'SiLinux' },
  { name: 'Kubernetes', icon: 'SiKubernetes', color: '#326CE5' },
  { name: 'GH Actions', icon: 'SiGithubactions', color: '#2088FF' },
  { name: 'Terraform', icon: 'SiTerraform', color: '#7B42BC' },
  { name: 'Jenkins', icon: 'SiJenkins', color: '#D24939' },
  { name: 'FFmpeg', icon: 'SiFfmpeg', color: '#007808' },
];

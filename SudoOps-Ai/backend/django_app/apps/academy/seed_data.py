"""
Academy catalog used by `manage.py seed_academy`.

Captured from the live db.sqlite3 (6 paths, 6 courses, 18 lessons, 4 projects).
IDs are kept so a freshly seeded database matches the existing one.
Launch / enrollment-close dates are relative to the moment the seed runs, so a
new database always shows a few "just launched" courses with open enrollment.
"""

PATHS = [
    {"id": "fb6a44dd4e13478f8dced22c0d30af08", "slug": "ai-agent-engineer", "title": "AI Agent Engineer",
     "description": "", "color": "#6366f1", "level": "Intermediate", "order": 0},
    {"id": "92b0143dbd4d42299c9ce488aaafb4c6", "slug": "devops-master", "title": "DevOps Master",
     "description": "", "color": "#06b6d4", "level": "Advanced", "order": 1},
    {"id": "6cce0ed41475436f9425c4d1edea6c6f", "slug": "cloud-architect", "title": "Cloud Architect",
     "description": "", "color": "#10b981", "level": "Intermediate", "order": 2},
    {"id": "25fef7416a04422c8bc9a85c11c77eac", "slug": "kubernetes-expert", "title": "Kubernetes Expert",
     "description": "", "color": "#818cf8", "level": "Advanced", "order": 3},
    {"id": "9c93ab9fd0cf4fa8acb729096413cc17", "slug": "terraform-engineer", "title": "Terraform Engineer",
     "description": "", "color": "#f59e0b", "level": "Beginner", "order": 4},
    {"id": "5547e6d5592540e78d6ef614724926b5", "slug": "security-devsecops", "title": "Security & DevSecOps",
     "description": "", "color": "#ef4444", "level": "Advanced", "order": 5},
]

# launched_days_ago / closes_in_days: None = no launch banner / enrollment never closes
COURSES = [
    {"id": "8f6acd90f3aa4d0cabd4f82711d4827e", "slug": "building-ai-agents", "path": "ai-agent-engineer",
     "title": "Building AI Agents with Python", "description": "", "level": "Intermediate",
     "color": "#6366f1", "hours": 6.0, "order": 0, "launched_days_ago": 3, "closes_in_days": 7},
    {"id": "5009a13a428f442c930d4ee584ac7463", "slug": "cicd-github-actions", "path": "devops-master",
     "title": "CI/CD Pipelines with GitHub Actions", "description": "", "level": "Beginner",
     "color": "#06b6d4", "hours": 4.0, "order": 1, "launched_days_ago": None, "closes_in_days": None},
    {"id": "c2f6d489841447ae9d64be960490afbd", "slug": "k8s-fundamentals", "path": "kubernetes-expert",
     "title": "Kubernetes Fundamentals", "description": "", "level": "Beginner",
     "color": "#818cf8", "hours": 8.0, "order": 2, "launched_days_ago": 7, "closes_in_days": 14},
    {"id": "3326e9857b6e48ad987be7ffabcdda1b", "slug": "aws-multi-region", "path": "cloud-architect",
     "title": "AWS Multi-Region Architecture", "description": "", "level": "Advanced",
     "color": "#10b981", "hours": 10.0, "order": 3, "launched_days_ago": None, "closes_in_days": None},
    {"id": "7cce5196075f4054849e25cc60c3e460", "slug": "terraform-modules", "path": "terraform-engineer",
     "title": "Terraform Modules & Best Practices", "description": "", "level": "Intermediate",
     "color": "#f59e0b", "hours": 5.0, "order": 4, "launched_days_ago": None, "closes_in_days": None},
    {"id": "f0f28b12bfea4abf93cc6ddef661e9e4", "slug": "zero-trust", "path": "security-devsecops",
     "title": "Zero Trust Security Model", "description": "", "level": "Advanced",
     "color": "#ef4444", "hours": 7.0, "order": 5, "launched_days_ago": 11, "closes_in_days": 23},
]

# Every course gets the same three-lesson outline; ids are per course, keyed by `order`.
LESSON_OUTLINE = [
    {"order": 0, "title": "Intro to {course}", "kind": "video", "duration_seconds": 900, "content": ""},
    {"order": 1, "title": "Hands-on lab", "kind": "video", "duration_seconds": 1800, "content": ""},
    {"order": 2, "title": "Assessment quiz", "kind": "quiz", "duration_seconds": 2700, "content": ""},
]

LESSON_IDS = {
    # course slug: [order 0, order 1, order 2]
    "building-ai-agents": ["4e247cc6e3df4b2a87812c1a31528ba6", "4b06a0e3effb47c2b53873e5b918dd43",
                           "23b7593b3c454d31a46a1a0ef9b7ee92"],
    "cicd-github-actions": ["08cb037d5a64446ab24b38f793eb9480", "5864240656584a6ebc720ee5155efe8a",
                            "d4814bdfce4c4e608e56cbae8b70446c"],
    "k8s-fundamentals": ["20aeb24fbe254bbca5c1ae08efb8832c", "b884a89f3d6343e28974acd4b37cfa63",
                         "9fdbf626bee548fe916351ca7f59bd81"],
    "aws-multi-region": ["ef5090da59474a7081ff9c373b61d107", "e874e9c614644a2da4914314c43ac461",
                         "f3478bcf4b7d40ad9aff8396dace8aa5"],
    "terraform-modules": ["ad2fdc97e0654658930fd1bf98720713", "3c956d2cbf6b4ca6bb9476174167abe2",
                          "95f8b599cbe246279a38227b26b855d0"],
    "zero-trust": ["abd49ef1051e4e4da5f951350584f10b", "88fed4c4096e40b1be112b9971eadeff",
                   "0f390a4b13ef4c75ac8a4c6342762c04"],
}

PROJECTS = [
    {"id": "83caae26526247d4b9ed9b92b5516167", "title": "Autonomous Deploy Agent",
     "description": "Build an agent that watches PRs, runs tests, and auto-merges when green.",
     "tech_stack": ["Python", "FastAPI", "GitHub API"], "hours": 24, "color": "#6366f1"},
    {"id": "d443363c17ff492f805248475568a09b", "title": "K8s Chaos Framework",
     "description": "Chaos-engineering harness that injects failures into a live cluster.",
     "tech_stack": ["Go", "Kubernetes", "Prometheus"], "hours": 32, "color": "#818cf8"},
    {"id": "d6d34969f9a8415f95aca27a2418df97", "title": "Multi-cloud Cost Dashboard",
     "description": "Aggregate spend from AWS, GCP, and Azure into a single React dashboard.",
     "tech_stack": ["React", "TypeScript", "Terraform"], "hours": 40, "color": "#10b981"},
    {"id": "35719f8ac527444dbdd21cc19d75be02", "title": "Secret-scanning Bot",
     "description": "GitHub bot that scans PRs for leaked secrets and blocks the merge.",
     "tech_stack": ["Node.js", "Regex", "Probot"], "hours": 18, "color": "#ef4444"},
]

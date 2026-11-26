# Data Instagram

Skill `ig-*` membaca dan menulis di `~/.claude/instagram/`. Folder ini adalah
salinannya supaya tidak hilang saat container cloud ditutup.

Di sesi baru, pulihkan dengan:

```bash
mkdir -p ~/.claude/instagram && cp -r .claude/instagram/. ~/.claude/instagram/
```

Skill-nya sendiri ada di `.claude/skills/` (sumber:
https://github.com/Jakeschincariol/instagram-agent-skill, lisensi MIT di
`.claude/skills/INSTAGRAM-AGENT-LICENSE`) dan otomatis terbaca di repo ini.

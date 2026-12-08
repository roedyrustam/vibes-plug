# Agent Evals & Trajectory Benchmark Expert — Panduan Bahasa Indonesia

Skill `agent-evals-benchmark-expert` menetapkan standar evaluasi deterministik untuk agen AI, router skill, dan pipeline multi-agen.

## Invarian Wajib
1. **Grader Deterministik Lebih Dulu**: Validasi skema JSON, argumen tool, exit code, dan anggaran token dengan kode sebelum memakai LLM-as-a-Judge.
2. **Wajib Kasus Uji Negatif**: Ukur tingkat false-positive agar skill/tool tidak salah terpicu pada prompt di luar domain.
3. **Pelacakan Varians**: Catat tingkat kelulusan, p95 latensi, dan biaya token pada setiap rilis prompt atau model.
4. **Anti-Kontaminasi**: Pisahkan dataset eval dari prompt produksi.

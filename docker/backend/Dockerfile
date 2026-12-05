FROM python:3.12-slim

WORKDIR /app
ENV PYTHONPATH=/app \
    MOTOR_ALOCACAO_LIB_PATH=/opt/sigaas/motor_alocacao.so \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Instala dependencias de compilacao C (GCC, Make, OpenMP, OpenCL ICD/PoCL) e runtime
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libgomp1 \
    libomp-dev \
    ocl-icd-opencl-dev \
    pocl-opencl-icd \
    clinfo \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Cria usuario nao-root para execucao segura
RUN groupadd -r appuser && useradd -r -g appuser -m -d /home/appuser -s /sbin/nologin appuser

# Copia e instala dependencias Python
COPY backend/requirements.txt requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copia codigo do backend e entrypoint
COPY backend /app
COPY docker/backend/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# Compila o motor C/OpenMP/OpenCL e instala .so fora de /app para evitar shadowing por volume
RUN cd /app/motor_alocacao && make clean && make USE_OPENCL=1 motor_alocacao.so benchmark \
    && mkdir -p /opt/sigaas \
    && cp /app/motor_alocacao/motor_alocacao.so /opt/sigaas/motor_alocacao.so \
    && chown -R appuser:appuser /app /opt/sigaas

USER appuser

EXPOSE 8000

ENTRYPOINT ["/entrypoint.sh"]

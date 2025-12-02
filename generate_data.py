import pandas as pd
import numpy as np
import os

np.random.seed(42)
n = 1000

data = {
    'latitude': np.random.uniform(-30, 30, n),
    'longitude': np.random.uniform(10, 70, n),
    'temperature': np.random.uniform(-2, 30, n),
    'salinity': np.random.uniform(30, 38, n),
    'oxygen': np.random.uniform(1, 8, n),
    'nitrate': np.random.uniform(0, 5, n),
    'phosphate': np.random.uniform(0, 3, n),
    'chlorophyll': np.random.uniform(0, 5, n),
    'depth': np.random.uniform(0, 2000, n)
}

df = pd.DataFrame(data)

# Generate target values with formulas
df['fish_quality'] = 50 + 5*df['oxygen'] - 2*np.abs(df['temperature']-15) + 4*df['chlorophyll'] + np.random.normal(0, 5, n)
df['fish_quantity'] = 100 + 30*df['nitrate'] + 20*df['chlorophyll'] - df['depth']*0.02 + np.random.normal(0, 10, n)

# Clip to valid ranges
df['fish_quality'] = np.clip(df['fish_quality'], 0, 100)
df['fish_quantity'] = np.clip(df['fish_quantity'], 0, 500)

script_dir = os.path.dirname(os.path.abspath(__file__))
output_paths = [
    os.path.join(script_dir, 'data', 'synthetic.csv'),
    'backend/data/synthetic.csv',
    'data/synthetic.csv'
]

output_path = None
for path in output_paths:
    dir_path = os.path.dirname(path)
    if os.path.exists(dir_path) or dir_path == os.path.dirname(script_dir) or 'backend' in dir_path:
        os.makedirs(os.path.dirname(path), exist_ok=True)
        output_path = path
        break

if not output_path:
    output_path = os.path.join(script_dir, 'data', 'synthetic.csv')
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

df.to_csv(output_path, index=False)
print(f'Generated {len(df)} rows of synthetic data at {output_path}')


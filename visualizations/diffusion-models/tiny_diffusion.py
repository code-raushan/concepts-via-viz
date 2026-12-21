"""A tiny diffusion model in 1D. Run: python3 tiny_diffusion.py"""
# Copyright (c) 2026 Raushan Kumar. Non-commercial use only. See LICENSE.
import math

import torch
from torch import nn

torch.manual_seed(0)

T = 60
betas = torch.linspace(1e-4, 0.12, T)
alphas = 1.0 - betas
alpha_bars = torch.cumprod(alphas, dim=0)


def data_batch(n):
    side = torch.randint(0, 2, (n, 1)).float() * 2 - 1   # -1 or +1
    return side + 0.08 * torch.randn(n, 1)               # two narrow bumps


class Denoiser(nn.Module):
    def __init__(self, width=32):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(1 + 16, width), nn.SiLU(),
            nn.Linear(width, width), nn.SiLU(),
            nn.Linear(width, 1),
        )

    def forward(self, x, t):
        # x: (n, 1) noisy values, t: (n, 1) in [0, 1)
        freqs = torch.exp(torch.linspace(0, math.log(50), 8))
        angles = t * freqs * 2 * math.pi
        time_features = torch.cat([torch.sin(angles), torch.cos(angles)], dim=1)
        return self.net(torch.cat([x, time_features], dim=1))


model = Denoiser()
optimizer = torch.optim.Adam(model.parameters(), lr=3e-3)

# Train: predict the noise eps that was added at a random step t.
for step in range(3000):
    x0 = data_batch(256)
    t_idx = torch.randint(0, T, (256,))
    t = (t_idx.float() / T)[:, None]
    eps = torch.randn_like(x0)
    a_bar = alpha_bars[t_idx][:, None]
    x_t = a_bar.sqrt() * x0 + (1 - a_bar).sqrt() * eps
    loss = ((model(x_t, t) - eps) ** 2).mean()

    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

    if step % 500 == 0:
        print(f"step {step:4d}  loss {loss.item():.3f}")


@torch.no_grad()
def sample(n=2000):
    x = torch.randn(n, 1)                    # start from pure noise at step T
    for t_idx in range(T - 1, -1, -1):
        t = torch.full((n, 1), t_idx / T)
        eps_hat = model(x, t)                # network predicts the noise
        beta, alpha = betas[t_idx], alphas[t_idx]
        a_bar = alpha_bars[t_idx]

        # Reverse step: remove predicted noise, then rescale.
        x = (x - beta / (1 - a_bar).sqrt() * eps_hat) / alpha.sqrt()

        if t_idx > 0:                        # add back the step's uncertainty
            a_prev = alpha_bars[t_idx - 1]
            sigma = (beta * (1 - a_prev) / (1 - a_bar)).sqrt()
            x = x + sigma * torch.randn_like(x)
    return x


samples = sample()
near_left = (samples < 0).float().mean().item()
print(f"samples below 0: {near_left:.2f}, above 0: {1 - near_left:.2f}")
print(f"sample mean: {samples.mean().item():+.2f}, std: {samples.std().item():.2f}")

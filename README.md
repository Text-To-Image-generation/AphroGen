<h1 align="center">AphroGen</h1>
<h4 align="center">A Fast, Free And Reliable Meme Generation API</h4>

**Production Servers**

| Name       | URL                 | Description                                                                                                                                                                                                        |
| :--------- | :------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production | aphro.vercel.app    | The public API for generating images                                                                                                                                                                                            |

## API Reference

- [Generate Images](#generate-images)
- [Image Generation Routes](#image-generation-routes)
- [Project Information](#project-information)

## Generate Images

The `/generate` endpoint of the API is used to produce various pictures. The Generate Endpoint is made up of several routes, each with its own goal of generating unique images.

Example

```HTTP
GET /generate/wanted?avatar=https://avatars.githubusercontent.com/u/88582190?v=4
```
<kbd><img src="https://aphro.vercel.app/generate/wanted?avatar=https://avatars.githubusercontent.com/u/88582190?v=4" width=150px></kbd>

The `generate/wanted` route is used to generate a wanted image with the provided avatar image link. Check The API Reference for all different routes, [API Reference](#api-reference). 


It will send you the file as the response body whenever you request an image. If you're using code to produce, you'll need to use an Image Libary to parse the image raw data from the response content. Here's an example in Python

```python
import requests
from PIL import Image

data=requests.get("https://aphro.vercel.app/generate/wanted?avatar=https://avatars.githubusercontent.com/u/88582190?v=4",stream=True).raw
im=Image.open(data)
im.save("wanted.png")
```

The code above requests the API to generate a wanted image with the provided avatar image link and using `.raw` to load the raw content of the requests. Then using [Pillow Libary](https://pypi.org/project/Pillow) to read the Raw Data into an actual image and saving it as `wanted.png`.

## Image Generation Routes

All the routes in this Image Generation Section Requires the Parameter `avatar` or `image` or Either Both In Its URL.

```HTTP
GET /generate/wanted?avatar={AVATAR_IMAGE_LINK}
```
```HTTP
GET /generate/beautiful?avatar={AVATAR_IMAGE_LINK}
```
```HTTP
GET /generate/3000years?avatar={AVATAR_IMAGE_LINK}
```
```HTTP
GET /generate/expose?avatar={AVATAR_IMAGE_LINK}
```
```HTTP
GET /generate/hail?avatar={AVATAR_IMAGE_LINK}
```
```HTTP
GET /generate/deepfuck?avatar={AVATAR_IMAGE_LINK}
```
```HTTP
GET /generate/circle?avatar={AVATAR_IMAGE_LINK}
```
```HTTP
GET /generate/blur?avatar={AVATAR_IMAGE_LINK}
```

This Route Specifically Requires Both The `avatar` and `image` parameter in its URL

```HTTP
GET /generate/batslap?avatar={AVATAR_IMAGE_LINK}&image={SECOND_AVATAR_LINK}
```

## Project Information

Because the API is still in development and will be, small errors in endpoints and routes are to be expected. I still have a lot more things in mind for this API, which I will implement soon.

## Where's The Code?

At the moment, this API is not open-source since I still have a lot of stuff to add, correct, and improve. I'm willing to preserve it as a Free To Use API, but not as an open-source project. Although, I may change my mind in the near future.

## Doge Run Deployment Scripts

A TypeScript-based Anchor client is available in the `/scripts` workspace to help deploy and operate the Doge Run SPL token and on-chain configuration.

### Prerequisites

1. Copy the sample environment file and fill in the required values:
   ```bash
   cp .env.example .env
   ```
2. Place the Doge Run program IDL at `scripts/idl/doge_run.json` (or set `DOGERUN_IDL_PATH`).
3. Install dependencies for the scripting workspace:
   ```bash
   npm install --prefix scripts
   ```

> **Environment variables**: `ANCHOR_PROVIDER_URL`, `ANCHOR_WALLET`, `DOGERUN_PROGRAM_ID`, `DOGERUN_TREASURY`, `DOGERUN_MINT`, and `DOGERUN_VAULT_OWNER` must be configured before running the scripts.

### Running the scripts

All commands can be executed either with npm or via the `anchor run` helpers defined in `Anchor.toml`.

```bash
# npm
npm --prefix scripts run create-mint -- --vault-owner <VAULT_PDA>

# anchor run
anchor run create_mint -- --vault-owner <VAULT_PDA>
```

| Command | Purpose | Notes |
| ------- | ------- | ----- |
| `create-mint` | Creates the DRUN mint, optionally generates the mint keypair, and mints the total supply into the vault or an intermediary owner. | Use `--mint-keypair` to save the mint signer locally and `--intermediary-owner` if the program vault cannot hold the initial supply directly. |
| `initialize-config` | Calls `initialize_config`, ensures the vault token account exists, and wires treasury, fees, rewards, and cooldowns. | Accepts JSON overrides via `--args`/`--accounts` for custom IDL layouts. |
| `top-up-vault` | Transfers DRUN from the deployer (or another owner) into the vault ATA. | Validates balances before submitting the transfer. |
| `query-config` | Fetches and prints the on-chain configuration account. | Supports JSON or table output and PDA derivation via `--config-seed`. |
| `simulate-claim` | Builds and simulates the `claim` instruction for verification without sending a transaction. | Provide additional accounts or arguments through `--accounts` / `--args` if the IDL expects more fields. |

### Localnet vs mainnet deployment

- **Localnet**: start a validator (`solana-test-validator`), set `ANCHOR_PROVIDER_URL=http://127.0.0.1:8899`, and use disposable keypairs.
- **Devnet/Mainnet**: update `ANCHOR_PROVIDER_URL` to the target cluster RPC URL and supply the production wallet/treasury addresses. Review each command’s options before broadcasting transactions.

Refer to the inline command help (`--help`) for the full list of flags and defaults.

## Contact

> **Developed And Maintained By [Cookey](https://github.com/NotCookey)**

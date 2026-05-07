# EC2 Template Import

Use this flow to import template assets from `~/3D模型` into the production EC2 environment.

Command:

```bash
npm run import:templates:ec2
```

Default assumptions:

- SSH user: `ubuntu`
- SSH key: `~/aws/xuechengwu-ohio.pem`
- Target host: `3.137.155.114`
- Remote directory: `/home/ubuntu/cloz-design`

Overridable environment variables:

- `SSH_KEY`
- `SSH_USER`
- `TARGET_HOST`
- `REMOTE_DIR`
- `REMOTE_IMPORT_ROOT`
- `ARCHIVE_PATH`
- `TEMPLATE_IMPORT_SOURCE_DIR` (defaults to `~/3D模型`)

What it does:

1. Generates a dry-run manifest from `TEMPLATE_IMPORT_SOURCE_DIR`
2. Packs `preview.png`, `model.glb`, `pattern.svg`, `project.zprj`, and optional `SEO.txt`
3. Uploads the bundle to EC2
4. Calls the remote API locally on EC2 to upload assets to S3 and create/update template records
5. Cleans remote temporary files after import

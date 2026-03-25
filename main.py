
from contextlib import asynccontextmanager
from typing import Annotated, Final, TypedDict
from fastapi import FastAPI, HTTPException, Request, File, UploadFile, status
from fastapi.responses import  HTMLResponse
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles
from rich import print
from datetime import datetime
from supabase import acreate_client, AsyncClient
import pathlib


supabase_client: AsyncClient 

@asynccontextmanager
async def lifespan(app: FastAPI):
  global supabase_client
  supabase_client = await acreate_client(SUPABASE_URL, SUPABASE_KEY)

  buckets = await supabase_client.storage.list_buckets()
  bucket_names = [b.name for b in buckets]

  if "images" not in bucket_names:
    await supabase_client.storage.create_bucket(
      "images",
      options={"public": True}
    )
    print("Bucket created")
  else:
    print("Bucket already exists, skipping...")

  yield

app = FastAPI(lifespan=lifespan)




BUCKET_NAME = "images"



TEMPLATE_PATH: Final[pathlib.Path] = pathlib.Path(__file__).parent / "template"
STATIC_PATH: Final[pathlib.Path] = pathlib.Path(__file__).parent / "static"
IMG_PATH: Final[pathlib.Path] = STATIC_PATH / "img"

app.mount("/static", StaticFiles(directory=STATIC_PATH), name="static")
app.mount("/img", StaticFiles(directory=IMG_PATH), name="img")

template = Jinja2Templates(
  directory=TEMPLATE_PATH,
)

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}


class JsonFileType(TypedDict):
  name: list[str]


async def tst():
  return None

@app.get('/', response_class=HTMLResponse)
async def index(req: Request):
  return template.TemplateResponse(
    request=req,
    name="index.html",
    context={},
  )


@app.post('/upload', status_code=status.HTTP_201_CREATED)
async def upload(
  file: Annotated[UploadFile, File(...)]
):
  exe = file.filename.split(".")[-1] if file.filename else None
  if exe not in ALLOWED_EXTENSIONS:
    return HTTPException(
      status_code=status.HTTP_400_BAD_REQUEST,
      detail="Invalid file type"
    )
  
  content = await file.read()
  fileName = f'{datetime.now().strftime("%Y%m%d%H%M%S")}.{exe}'
  
  filePath = f'upload/{fileName}'
  
  assert file.content_type is not None
  await supabase_client.storage.from_(BUCKET_NAME).upload(
    path=filePath,
    file=content,
    file_options= {"content-type": file.content_type }
  )

  public_url = await supabase_client.storage.from_(BUCKET_NAME).get_public_url(filePath)
  
  return {"url": public_url, "path": filePath}

@app.get('/api/image-list')
async def image_list_api():
    # list all files in the uploads folder
  files = await supabase_client.storage.from_(BUCKET_NAME).list("upload")

  image_list = [
    {
      "name": file["name"],
      "url": await supabase_client.storage.from_(BUCKET_NAME).get_public_url(f"upload/{file['name']}")
    }
     for file in files
  ]

  return {"images": image_list}

@app.get('/image-list', response_class=HTMLResponse)
async def image_list(req: Request) -> HTMLResponse:
  files = await supabase_client.storage.from_(BUCKET_NAME).list("upload")
 
  images = []

  for file in files:
    url = (await supabase_client.storage 
      .from_(BUCKET_NAME) 
      .get_public_url(f"upload/{file['name']}")
    )

    images.append({"name": file["name"],"url": url})
  
  return template.TemplateResponse(
    request=req,
    name="image_list.html",
    context={"images": images[::-1]},  # newest first
  )



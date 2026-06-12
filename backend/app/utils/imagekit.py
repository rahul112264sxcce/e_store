
import os
from dotenv import load_dotenv
from imagekitio import ImageKit
load_dotenv()

imagekit = ImageKit(
    private_key=os.environ.get("IMAGEKIT_PRIVATE_KEY")
)
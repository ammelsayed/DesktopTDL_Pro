import webview
from os import path

class Api:

    def nothing():
        pass

if __name__ == "__main__":
    api = Api()

    if path.exists("../webfiles"):
        gui_source = path.abspath("./webfiles/index.html") 
    else:
        gui_source = "https://desktoptdl.pages.dev/"

    window = webview.create_window(
        "DesktopTDL",
        gui_source,
        min_size=(750,650),
        resizable=True,
        js_api=api
    )
    webview.start(icon='./webfiles/assets/logo.png')
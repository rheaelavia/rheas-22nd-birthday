# Rhea's 22nd Birthday Website

This is a beginner-friendly, static website. It uses the supplied beach illustration in `assets/beach.png`; no new artwork is required. It has three sections (Home, Gallery, Thank You) and works on phones and computers.

## A. See the website on your computer first

1. Download and install Visual Studio Code: https://code.visualstudio.com/
2. Download and install GitHub Desktop: https://desktop.github.com/
3. Unzip the `rhea-22-birthday-website.zip` file.
4. In VS Code choose **File → Open Folder**, then choose the unzipped `rhea-22-birthday-website` folder.
5. In VS Code, open `index.html`. Right-click inside it and choose **Open with Live Server** if you have installed the free Live Server extension. If you don't have it: click the Extensions icon on the left, search `Live Server`, choose the one by Ritwick Dey, click Install, then try again.
6. The website opens in your browser. The birthday pages work immediately. The guest photo upload area will say it needs setup until you connect Supabase.

## B. Turn on shared guest photo uploads (free tier)

You need this only if guests must upload photos and everyone must see them. Without this setup, the rest of the website still works, but uploads will not be shared.

1. Go to https://supabase.com and create a free account and project.
2. In the project, open **Storage** and make a bucket named `birthday-photos` (you can also create it using the SQL below).
3. Open **SQL Editor → New query**.
4. Open the file `supabase.sql` from this folder, copy all its contents, paste into the SQL editor, and click **Run**. It creates the photo table, public read and anonymous upload rules, and the public image bucket.
5. In Supabase, open **Project Settings → API** (the exact menu may be labelled API Keys in the current dashboard). Copy the **Project URL** and the **publishable/anon key**. Never copy a `service_role` or secret key.
6. In VS Code open `config.js`. Paste the Project URL between the first pair of quotes on `SUPABASE_URL`, and paste the publishable/anon key between the quotes on `SUPABASE_ANON_KEY`. Save.
7. Refresh the website. Try uploading one test photo. Open the website in another browser/private window to check that the photo appears there too.

### Important gallery safety notes

The gallery is public: anyone who can access the website can view photos, and anyone can upload. Only share the link with people you trust. Ask guests to upload only photos they have permission to share. The site restricts file types and size to 5 MB per image. The supplied database rules do not provide a password or automatic spam prevention, and do not let guests delete photos. Review uploads in the Supabase dashboard and remove inappropriate files there. Free-plan storage and bandwidth are limited; check the current Supabase limits before the event and do not promise unlimited uploads.

## C. Put the website online for free with GitHub Pages

1. Create a free account at https://github.com.
2. Create a new **public** repository named `rheas-22nd-birthday`.
3. Upload all files and folders from this unzipped website folder to the repository (not the ZIP itself). Keep the folder structure exactly the same: `index.html`, `styles.css`, `script.js`, `config.js`, `supabase.sql`, and `assets/`.
4. In your repository, click **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Choose branch **main** and folder **/(root)**, then click **Save**.
7. Wait a few minutes. GitHub will show your website address, usually `https://YOUR-USERNAME.github.io/rheas-22nd-birthday/`.
8. Open that address on your phone and test every section and photo upload.

GitHub Pages is static hosting, so Supabase is a separate service for the shared gallery. Your Supabase publishable/anon key is intended for browser use only when Row Level Security is configured; never put a secret/service-role key in `config.js`. Anyone can inspect a public website's front-end code, so do not store private information there.

## D. Change the thank-you note

Open `index.html`, find the words inside the `thankyou-copy` section, and replace them with your own message. Save and refresh.

## E. Change the birthday date or heading

Open `index.html` and search for `Rhea’s 22nd` or `30th December 2026`. Edit the words and save.

## Artwork and fonts

The beach image provided for this project is `assets/beach.png`. The title uses a Copperplate-like system font if available; exact Copperplate Gothic 29BC requires a properly licensed font file. The other headings use Cormorant Garamond from Google Fonts when the visitor has internet access. No music is included.

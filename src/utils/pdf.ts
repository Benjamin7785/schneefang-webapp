import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import { Project, SurfaceWithResult } from '../domain/types';

// Logo als SVG direkt eingebettet
const LOGO_SVG = `<svg version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" viewBox="0 0 784.2 549.3" style="enable-background:new 0 0 784.2 549.3;" xml:space="preserve">
<style type="text/css">
	.st0{display:none;}
	.st1{display:inline;}
	.st2{fill:#FFE0D2;}
	.st3{fill:#141464;}
	.st4{fill:#FF641E;}
</style>
<g id="Logo">
	<g>
		<g>
			<path class="st3" d="M395.9,399.9c3.5,0,5.9,2.4,5.9,5.9c0,3.5-2.4,5.8-5.9,5.8c-3.5,0-5.8-2.4-5.8-5.8C390.1,402.3,392.4,399.9,395.9,399.9z"/>
		</g>
		<g>
			<circle class="st4" cx="581.4" cy="217.2" r="22.4"/>
		</g>
		<g>
			<path class="st4" d="M548,176.4c-6.8,0-13.5-3-18-8.6c-0.1-0.1-0.2-0.3-0.3-0.4l-30.8-41c-2.6-3.4-1.9-8.3,1.6-10.9c3.4-2.6,8.3-1.9,10.9,1.6l30.5,40.6c0.1,0.1,0.1,0.2,0.2,0.3c2.2,2.8,6.1,3.7,9.3,2.1c3.2-1.6,4.8-5.3,3.8-8.7c0-0.1-0.1-0.2-0.1-0.3l-14.7-48.7c-1.2-4.1,1.1-8.5,5.2-9.7c4.1-1.2,8.5,1.1,9.7,5.2l14.8,49.1c0.1,0.2,0.1,0.4,0.1,0.5c2.8,10.5-2.1,21.6-11.8,26.5C555,175.6,551.5,176.4,548,176.4z"/>
		</g>
		<g>
			<path class="st4" d="M615.1,176.8c-3.7,0-7.5-0.9-11-2.8c-9.6-5.2-14.2-16.4-11-26.8c0-0.2,0.1-0.4,0.2-0.5L609.5,98c1.4-4.1,5.8-6.3,9.9-4.9c4.1,1.4,6.3,5.8,4.9,9.9l-16.1,48.2c0,0.1-0.1,0.2-0.1,0.3c-1.1,3.4,0.4,7.1,3.5,8.8c3.1,1.7,7.1,0.9,9.3-1.8c0.1-0.1,0.1-0.2,0.2-0.3l31.7-39.7c2.7-3.4,7.6-3.9,10.9-1.2c3.4,2.7,3.9,7.6,1.2,10.9l-32,40c-0.1,0.1-0.2,0.3-0.4,0.4C628.2,174,621.7,176.8,615.1,176.8z"/>
		</g>
		<g>
			<path class="st4" d="M510.7,227.5C510.7,227.5,510.6,227.5,510.7,227.5l-24.2-0.2c-4.3,0-7.8-3.5-7.7-7.8c0-4.3,3.5-7.7,7.8-7.7c0,0,0,0,0.1,0l23.7,0.2c0.1,0,0.2,0,0.3,0c3.6,0,6.6-2.6,7.3-6.1c0.6-3.5-1.3-7-4.7-8.3c-0.1,0-0.2-0.1-0.3-0.1l-47.7-17.6c-4-1.5-6.1-6-4.6-10c1.5-4,6-6.1,10-4.6l48.1,17.8c0.2,0.1,0.4,0.1,0.5,0.2c10.1,4.1,15.9,14.7,14,25.4c-1.9,10.7-11.2,18.6-22,18.9C511,227.5,510.9,227.5,510.7,227.5z"/>
		</g>
		<g>
			<path class="st4" d="M676.2,227.5C676.2,227.5,676.2,227.5,676.2,227.5l-24.1-0.1c-0.2,0-0.4,0-0.6,0c-10.8-0.3-20-8.3-21.9-19c-1.9-10.7,4-21.3,14.1-25.3c0.2-0.1,0.3-0.1,0.5-0.2l48.1-17.5c4-1.5,8.5,0.6,10,4.6c1.5,4-0.6,8.5-4.6,10l-47.8,17.4c-0.1,0-0.2,0.1-0.3,0.1c-3.3,1.3-5.3,4.7-4.7,8.2c0.6,3.5,3.7,6.1,7.2,6.1c0.1,0,0.3,0,0.4,0l23.7,0.1c4.3,0,7.8,3.5,7.7,7.8C683.9,224,680.5,227.5,676.2,227.5z"/>
		</g>
		<g>
			<g>
				<path class="st3" d="M88.4,307.3c0.1-27,19.3-46,45.5-46c24.3,0,42.9,16.3,42.9,43.2c0,2.8-0.2,5.7-0.6,8.8c-0.1,0.7-0.7,1.3-1.5,1.3h-60.8c-1,0-1.7,0.9-1.4,1.9c2.6,9.4,12.6,15.8,23.2,15.8c8.3,0,15.6-3.7,21.2-11.2c0.5-0.7,1.4-0.8,2.1-0.3l14.5,10.8c0.6,0.5,0.8,1.3,0.4,2c-8.5,13.1-23.5,20.1-38.6,20.1C106.7,353.5,88.4,333.1,88.4,307.3z M153.1,298.6c0.9,0,1.7-0.9,1.5-1.8c-1.9-9-9.7-15.6-20.3-15.6c-11,0-19.5,6.5-21.5,15.6c-0.2,0.9,0.5,1.8,1.5,1.8H153.1z"/>
			</g>
			<g>
				<path class="st3" d="M191.6,350.1v-85.6c0-0.8,0.7-1.5,1.5-1.5h19.6c0.8,0,1.4,0.6,1.5,1.4l0.2,5.1c0.1,1.3,1.6,1.9,2.5,1c5.1-5.1,13.7-9.4,24.9-9.4c20.5,0,34.9,13.5,34.9,34.8v54.1c0,0.8-0.7,1.5-1.5,1.5h-20.6c-0.8,0-1.5-0.7-1.5-1.5v-48c0-12.3-7.9-18.9-18.3-18.9c-10.4,0-19.6,6.6-19.6,18.9v48c0,0.8-0.7,1.5-1.5,1.5h-20.6C192.3,351.6,191.6,350.9,191.6,350.1z"/>
			</g>
			<g>
				<path class="st3" d="M290.3,307.3c0.1-27,19.3-46,45.5-46c24.3,0,42.9,16.3,42.9,43.2c0,2.8-0.2,5.7-0.6,8.8c-0.1,0.7-0.7,1.3-1.5,1.3h-60.8c-1,0-1.7,0.9-1.4,1.9c2.6,9.4,12.6,15.8,23.2,15.8c8.3,0,15.6-3.7,21.2-11.2c0.5-0.7,1.4-0.8,2.1-0.3l14.5,10.8c0.6,0.5,0.8,1.3,0.4,2c-8.5,13.1-23.5,20.1-38.6,20.1C308.6,353.5,290.3,333.1,290.3,307.3z M355,298.6c0.9,0,1.7-0.9,1.5-1.8c-1.9-9-9.7-15.6-20.3-15.6c-11,0-19.5,6.5-21.5,15.6c-0.2,0.9,0.5,1.8,1.5,1.8H355z"/>
			</g>
			<g>
				<path class="st3" d="M395.1,263.1h20c0.8,0,1.5,0.6,1.5,1.4l0.2,5.7c0.1,1.4,1.8,2,2.7,0.8c4.8-6.5,12.2-9.8,20.6-9.8c4.4,0,8.2,1,10.4,1.7c0.7,0.2,1.1,0.8,1,1.5l-1.6,18.1c-0.1,0.9-1,1.5-1.8,1.3c-2.4-0.7-5.6-1.5-9.3-1.5c-10.4,0-21.4,5.6-21.4,23.9v43.9c0,0.8-0.7,1.5-1.5,1.5h-20.7c-0.8,0-1.5-0.7-1.5-1.5v-85.6C393.6,263.8,394.2,263.1,395.1,263.1z"/>
			</g>
			<g>
				<path class="st3" d="M495.8,261.2c12.4,0,21,4,26.9,9.9c0.9,0.9,2.5,0.3,2.5-1l0.2-5.6c0-0.8,0.7-1.4,1.5-1.4h19.8c0.8,0,1.5,0.7,1.5,1.5l-0.2,77.7c-0.1,29.3-19.8,48.1-51.2,48.1c-15.7,0-31.5-6.7-41.8-18.1c-0.5-0.6-0.5-1.5,0.1-2l13.2-13c0.6-0.6,1.5-0.6,2.1,0c8.1,7.5,16.8,11.8,26.4,11.8c16.8,0,27.8-9.7,27.8-24.4v-3c-5.3,7.1-15.8,11.8-28.8,11.8c-25.1,0-42.9-19.5-42.9-46.2C452.9,280.3,470.7,261.2,495.8,261.2z M476.7,307.2c0,14,9.9,25.1,24,25.1c13.9,0,24.1-11.1,24.1-25.1c0-14.1-10.1-24.7-24.1-24.7C486.6,282.5,476.7,292.9,476.7,307.2z"/>
			</g>
			<g>
				<path class="st3" d="M607.4,307.3c0.1-27,19.3-46,45.5-46c24.3,0,42.9,16.3,42.9,43.2c0,2.8-0.2,5.7-0.6,8.8c-0.1,0.7-0.7,1.3-1.5,1.3h-60.8c-1,0-1.7,0.9-1.4,1.9c2.6,9.4,12.6,15.8,23.2,15.8c8.3,0,15.6-3.7,21.2-11.2c0.5-0.7,1.4-0.8,2.1-0.3l14.5,10.8c0.6,0.5,0.8,1.3,0.4,2c-8.5,13.1-23.5,20.1-38.6,20.1C625.6,353.5,607.4,333.1,607.4,307.3z M672,298.6c0.9,0,1.7-0.9,1.5-1.8c-1.9-9-9.7-15.6-20.3-15.6c-11,0-19.5,6.5-21.5,15.6c-0.2,0.9,0.5,1.8,1.5,1.8H672z"/>
			</g>
		</g>
		<g>
			<path class="st3" d="M570.5,351.8c-0.8,0-1.5-0.7-1.5-1.5v-7.7v-77.5c0-0.8,0.7-1.5,1.5-1.5h20.1c0.8,0,1.5,0.7,1.5,1.5v85.2c0,0.8-0.7,1.5-1.5,1.5h-12.5H570.5z"/>
		</g>
		<g>
			<g>
				<path class="st3" d="M172.3,425.3v-6c0-0.7,0.5-1.2,1.2-1.2h4.1c0.7,0,1.2-0.5,1.2-1.2V407c0-0.7,0.5-1.2,1.2-1.2h7.5c0.7,0,1.2,0.5,1.2,1.2v9.8c0,0.7,0.5,1.2,1.2,1.2h9c0.7,0,1.2,0.5,1.2,1.2v6c0,0.7-0.5,1.2-1.2,1.2h-8.8c-0.7,0-1.2,0.5-1.2,1.2v14.5c0,4,2.2,5.7,5.6,5.7c1.5,0,3.3-0.3,5.1-0.8c0.7-0.2,1.5,0.3,1.6,1l0.7,6.1c0.1,0.5-0.3,1.1-0.8,1.3c-2.3,0.9-5.6,1.5-8.3,1.5c-8.4,0-14-4.3-14-13.3v-16c0-0.7-0.5-1.2-1.2-1.2h-4C172.9,426.5,172.3,425.9,172.3,425.3z"/>
			</g>
			<g>
				<path class="st3" d="M205.2,437c0-11.6,8.3-19.8,19.6-19.8c10.5,0,18.5,7,18.5,18.6c0,1.1-0.1,2.1-0.2,3.3c-0.1,0.6-0.6,1.1-1.2,1.1h-24.8c-0.9,0-1.5,0.9-1.1,1.8c1.5,3.5,5.5,5.9,9.7,5.9c3.4,0,6.4-1.4,8.8-4.4c0.4-0.5,1.2-0.6,1.7-0.2l5.3,4c0.5,0.4,0.7,1.1,0.3,1.7c-3.7,5.3-10,8.2-16.3,8.2C213.1,457,205.2,448.2,205.2,437z M232.3,433.3c0.9,0,1.4-0.8,1.2-1.7c-1.1-3.4-4.3-5.8-8.5-5.8c-4.4,0-7.8,2.4-9,5.8c-0.3,0.8,0.3,1.7,1.2,1.7H232.3z"/>
			</g>
			<g>
				<path class="st3" d="M249.3,437c0-11.2,9-19.9,20.3-19.9c6.8,0,13.6,3.4,17.2,9.9c0.3,0.6,0.1,1.3-0.4,1.6l-5.7,3.6c-0.6,0.4-1.3,0.2-1.7-0.4c-2.3-3.7-5.8-5.4-9.2-5.4c-6.1,0-10.4,4.7-10.4,10.7c0,5.9,4.4,10.5,10.2,10.5c3.8,0,7-1.6,9.5-5.5c0.4-0.6,1.1-0.7,1.7-0.3l5.4,3.8c0.5,0.4,0.7,1,0.4,1.6c-3.6,6.3-10.4,9.7-17.2,9.7C258,457,249.3,448.1,249.3,437z"/>
			</g>
			<g>
				<path class="st3" d="M295.4,455v-53.5c0-0.7,0.5-1.2,1.2-1.2h7.8c0.7,0,1.2,0.5,1.2,1.2v17.9c0,1,1.1,1.6,1.9,1c2.2-1.7,5.5-3,9.5-3c8.7,0,15,5.8,15,15V455c0,0.7-0.5,1.2-1.2,1.2H323c-0.7,0-1.2-0.5-1.2-1.2v-20.1c0-5.3-3.4-8.1-7.8-8.1c-4.5,0-8.4,2.9-8.4,8.1V455c0,0.7-0.5,1.2-1.2,1.2h-7.8C295.9,456.2,295.4,455.6,295.4,455z"/>
			</g>
			<g>
				<path class="st3" d="M343.1,455v-35.7c0-0.7,0.5-1.2,1.2-1.2h7.3c0.6,0,1.2,0.5,1.2,1.2l0,0.5c0,1,1.2,1.5,2,0.8c2.3-1.8,5.6-3.3,9.9-3.3c8.8,0,15.1,5.8,15.1,15V455c0,0.7-0.5,1.2-1.2,1.2h-7.8c-0.7,0-1.2-0.5-1.2-1.2v-20.1c0-5.3-3.4-8.1-7.9-8.1s-8.5,2.9-8.5,8.1V455c0,0.7-0.5,1.2-1.2,1.2h-7.8C343.6,456.2,343.1,455.6,343.1,455z"/>
			</g>
			<g>
				<path class="st3" d="M390.8,454.8v-35.5c0-0.7,0.6-1.3,1.3-1.3h7.6c0.7,0,1.3,0.6,1.3,1.3v35.5c0,0.7-0.6,1.3-1.3,1.3h-7.6C391.4,456.2,390.8,455.6,390.8,454.8z"/>
			</g>
			<g>
				<path class="st3" d="M422.7,401.4v27.8c0,1.1,1.3,1.6,2.1,0.9l11.5-11.7c0.2-0.2,0.5-0.4,0.9-0.4h10c1.1,0,1.6,1.3,0.8,2.1l-13.8,13.4c-0.4,0.4-0.5,1.1-0.1,1.6l14.8,19c0.6,0.8,0.1,2-1,2h-9.5c-0.4,0-0.7-0.2-1-0.5L427.5,442c-0.4-0.6-1.3-0.7-1.8-0.1l-2.6,2.6c-0.2,0.2-0.4,0.5-0.4,0.9v9.6c0,0.7-0.5,1.2-1.2,1.2h-7.7c-0.7,0-1.2-0.5-1.2-1.2v-53.5c0-0.7,0.5-1.2,1.2-1.2h7.7C422.2,400.2,422.7,400.8,422.7,401.4z"/>
			</g>
			<g>
				<path class="st3" d="M460,445.3c3.3,0,5.9,2.6,5.9,5.8c0,3.3-2.6,5.8-5.9,5.8c-3.3,0-5.9-2.5-5.9-5.8C454.1,447.9,456.6,445.3,460,445.3z"/>
			</g>
			<g>
				<path class="st3" d="M475.2,455v-35.9c0-0.6,0.5-1.1,1.1-1.1h7.5c0.6,0,1.1,0.5,1.1,1.1l0,0.7c0,0.9,1.1,1.4,1.9,0.8c2.3-1.9,5.7-3.4,10-3.4c8.8,0,15.1,5.8,15.1,15V455c0,0.6-0.5,1.1-1.1,1.1h-7.9c-0.6,0-1.1-0.5-1.1-1.1v-20.2c0-5.3-3.4-8.1-7.9-8.1s-8.5,2.9-8.5,8.1V455c0,0.6-0.5,1.1-1.1,1.1h-7.9C475.7,456.2,475.2,455.7,475.2,455z"/>
			</g>
			<g>
				<path class="st3" d="M524.2,418h7.5c0.7,0,1.2,0.5,1.2,1.2l0,0.4c0,1.1,1.4,1.6,2.1,0.8c2-2.1,4.8-3.2,8-3.2c1.6,0,3,0.3,4,0.6c0.6,0.2,0.9,0.7,0.9,1.3l-0.6,6.6c-0.1,0.8-0.8,1.3-1.5,1.1c-0.9-0.2-2.1-0.4-3.3-0.4c-4.5,0-9.2,2.4-9.2,10.3v18.3c0,0.7-0.5,1.2-1.2,1.2h-7.8c-0.7,0-1.2-0.5-1.2-1.2v-35.7C523,418.6,523.5,418,524.2,418z"/>
			</g>
			<g>
				<path class="st3" d="M552.1,418h7.9c0.6,0,1.1,0.4,1.2,0.9l6.1,22.6c0.3,1.2,2.1,1.2,2.4,0l6.6-22.1c0.2-0.5,0.7-0.9,1.2-0.9h7.2c0.6,0,1,0.4,1.2,0.9l6.6,22.1c0.4,1.2,2.1,1.2,2.4,0l6.1-22.6c0.1-0.5,0.6-0.9,1.2-0.9h7.9c0.8,0,1.4,0.8,1.2,1.6l-10.5,35.6c-0.2,0.5-0.7,0.9-1.2,0.9h-10.8c-0.6,0-1.1-0.4-1.2-0.9l-5.4-18.1c-0.4-1.2-2.1-1.2-2.4,0l-5.4,18.1c-0.2,0.5-0.7,0.9-1.2,0.9h-10.8c-0.6,0-1.1-0.4-1.2-0.9l-10.5-35.6C550.6,418.8,551.2,418,552.1,418z"/>
			</g>
		</g>
	</g>
</g>
</svg>`;

// Konvertiert SVG zu PNG über Canvas (pdfmake unterstützt kein SVG)
async function convertSvgToPng(svgString: string): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const img = new Image();
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 600; // Größere Breite für prominentes Logo
          canvas.height = (600 / img.width) * img.height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas-Kontext konnte nicht erstellt werden'));
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const pngDataUrl = canvas.toDataURL('image/png');
          URL.revokeObjectURL(url);
          resolve(pngDataUrl);
        } catch (error) {
          URL.revokeObjectURL(url);
          reject(error);
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Fehler beim Laden des SVG'));
      };

      img.src = url;
    } catch (error) {
      reject(error);
    }
  });
}

// Logo als PNG-Data-URI (async)
async function getLogoDataUri(): Promise<string> {
  try {
    return await convertSvgToPng(LOGO_SVG);
  } catch (error) {
    console.error('Fehler beim Konvertieren des Logos zu PNG:', error);
    return '';
  }
}

// VFS-Initialisierung für pdfmake
try {
  const fontsVfs =
    (pdfFonts as { pdfMake?: { vfs?: Record<string, string> }; vfs?: Record<string, string> }).pdfMake?.vfs ??
    (pdfFonts as { vfs?: Record<string, string> }).vfs ??
    (pdfFonts as any).default?.vfs;

  if (fontsVfs) {
    pdfMake.vfs = fontsVfs;
  } else {
    // Fallback: VFS direkt von pdfFonts nehmen
    pdfMake.vfs = (pdfFonts as any).pdfMake?.vfs || (pdfFonts as any).vfs || {};
  }
} catch (error) {
  console.warn('pdfmake-VFS konnte nicht initialisiert werden:', error);
  pdfMake.vfs = pdfMake.vfs || {};
}

export async function exportProjectToPdf(project: Project, surfaces: SurfaceWithResult[]) {
  const logoDataUri = await getLogoDataUri();
  const docDefinition = buildDocDefinition(project, surfaces, logoDataUri);
  pdfMake.createPdf(docDefinition).download(`Schneefang-${project.location.projectName}.pdf`);
}

function buildDocDefinition(project: Project, surfaces: SurfaceWithResult[], logoDataUri: string) {
  const docDef: any = {
    pageSize: 'A4',
    pageMargins: [40, 100, 40, 80], // Mehr Platz für Header/Footer
    defaultStyle: {
      fontSize: 10,
    },
    header: function (currentPage: number, pageCount: number) {
      // Kein Header auf Deckblatt - Logo kommt ins Content
      return null;
    },
    footer: function (currentPage: number, pageCount: number) {
      const companyInfo = [
        'Ingenieurgesellschaft für Energietechnik NRW mbH',
        'Elsa-Brändström-Straße 103B, 44795 Bochum',
        'Email: Energiewende@energietechnik.nrw',
      ];
      return {
        columns: [
          {
            width: '*',
            text: `Seite ${currentPage} von ${pageCount}`,
            fontSize: 8,
            color: '#666666',
          },
          {
            width: 'auto',
            stack: companyInfo.map((line) => ({ text: line, fontSize: 7, color: '#666666', alignment: 'right' })),
            alignment: 'right',
          },
        ],
        margin: [40, 10, 40, 20],
      };
    },
    styles: {
      header: {
        fontSize: 20,
        bold: true,
        margin: [0, 0, 0, 12],
      },
      subheader: {
        fontSize: 14,
        bold: true,
        margin: [0, 0, 0, 6],
      },
      sectionHeader: {
        fontSize: 11,
        bold: true,
        margin: [0, 12, 0, 6],
      },
      tableHeader: {
        bold: true,
        fontSize: 9,
      },
      footnote: {
        fontSize: 7,
        italics: true,
      },
      formula: {
        fontSize: 9,
        margin: [0, 2, 0, 2],
      },
    },
    images: {},
    content: [
      // Deckblatt mit Logo
      ...(logoDataUri
        ? [
            {
              image: logoDataUri,
              width: 300,
              height: 150,
              fit: [300, 150],
              alignment: 'center',
              margin: [0, 40, 0, 40],
            },
          ]
        : [
            {
              text: 'Ingenieurgesellschaft\nfür Energietechnik NRW mbH',
              fontSize: 16,
              bold: true,
              alignment: 'center',
              margin: [0, 40, 0, 40],
            },
          ]),
      {
        text: 'Schneefang-Bemessung',
        style: 'header',
        alignment: 'center',
        margin: [0, 0, 0, 20],
      },
      {
        text: `Projekt: ${project.location.projectName}`,
        style: 'subheader',
        alignment: 'center',
        margin: [0, 0, 0, 12],
      },
      {
        text: `Erstellt: ${formatDate(project.createdAt)}`,
        alignment: 'center',
        margin: [0, 0, 0, 4],
      },
      {
        text: `Letzte Aktualisierung: ${formatDate(project.updatedAt)}`,
        alignment: 'center',
        margin: [0, 0, 0, 24],
      },
      projectInfoTable(project),
      {
        text: `Anzahl Dachflächen: ${surfaces.length}`,
        alignment: 'center',
        margin: [0, 24, 0, 0],
      },
      // Pro Dachfläche eine eigene Seite
      ...surfaces.flatMap((entry, index) => {
        return [
          { text: '', pageBreak: 'before' }, // Jede Dachfläche auf eigener Seite
          ...surfacePage(entry, index + 1),
        ];
      }),
      // Abschlusshinweis auf letzter Seite
      {
        text:
          'Hinweis: Die Berechnungen basieren auf den Eingabedaten und den Vorgaben aus DIN EN 1991-1-3/NA sowie ZVDH-Hinweisen. ' +
          'Manuelle Übersteuerungen sind im Report gekennzeichnet und sollten fachlich verifiziert werden.',
        style: 'footnote',
        margin: [0, 20, 0, 0],
      },
    ],
  };
  return docDef;
}

function projectInfoTable(project: Project) {
  return {
    table: {
      widths: ['auto', '*', 'auto', '*'],
      body: [
        [
          { text: 'Adresse', style: 'tableHeader' },
          project.location.address || '-',
          { text: 'PLZ / Ort', style: 'tableHeader' },
          `${project.location.postalCode ?? ''} ${project.location.municipality ?? ''}`.trim() || '-',
        ],
        [
          { text: 'Landkreis', style: 'tableHeader' },
          project.location.district || '-',
          { text: 'Bundesland', style: 'tableHeader' },
          project.location.federalState || '-',
        ],
        [
          { text: 'Gelände-Höhe', style: 'tableHeader' },
          project.altitude != null ? `${formatNumber(project.altitude)} m ü. NN` : '-',
          { text: 'Notizen', style: 'tableHeader' },
          project.notes || '-',
        ],
      ],
    },
    layout: 'lightHorizontalLines',
  };
}

function surfacePage(entry: SurfaceWithResult, index: number) {
  const { surface, result } = entry;

  const manualNotes: string[] = [];
  if (surface.overrides.groundSnowLoad) {
    manualNotes.push('Bodenschneelast manuell angepasst');
  }
  if (surface.overrides.roofSnowLoad) {
    manualNotes.push('Dachschneelast manuell angepasst');
  }
  if (surface.overrides.lineLoad) {
    manualNotes.push('Linienlast manuell angepasst');
  }
  if (surface.overrides.holderSpacing) {
    manualNotes.push('Halterabstand manuell angepasst');
  }

  return [
    {
      text: `Dachfläche ${index}: ${surface.name}`,
      style: 'header',
      margin: [0, 0, 0, 12],
    },
    {
      table: {
        widths: ['auto', '*', 'auto', '*'],
        body: [
          [
            { text: 'Schneelastzone', style: 'tableHeader' },
            surface.zone || '-',
            { text: 'Gelände-Höhe', style: 'tableHeader' },
            surface.altitude != null ? `${formatNumber(surface.altitude)} m` : '-',
          ],
          [
            { text: 'Dachneigung', style: 'tableHeader' },
            `${formatNumber(surface.slope)} °`,
            { text: 'Abstand Schneefang–First', style: 'tableHeader' },
            `${formatNumber(surface.guardDistance)} m`,
          ],
          [
            { text: 'Dachbreite (Traufe)', style: 'tableHeader' },
            `${formatNumber(surface.surfaceWidth)} m`,
            { text: 'Dachlänge (Firstrichtung)', style: 'tableHeader' },
            `${formatNumber(surface.surfaceLength)} m`,
          ],
          [
            { text: 'Formbeiwert μ', style: 'tableHeader' },
            formatNumber(surface.shapeCoefficient),
            { text: 'Expositionsfaktor C_e', style: 'tableHeader' },
            formatNumber(surface.exposureCoefficient),
          ],
          [
            { text: 'Thermischer Faktor C_t', style: 'tableHeader' },
            formatNumber(surface.thermalCoefficient),
            { text: 'Zusatzfaktor', style: 'tableHeader' },
            formatNumber(surface.additionalFactor),
          ],
          [
            { text: 'Halter je Reihe', style: 'tableHeader' },
            `${surface.guardRows}`,
            { text: 'Tragfähigkeit je Halter', style: 'tableHeader' },
            `${formatNumber(surface.holderCapacity)} kN`,
          ],
          ...(surface.roofCapacity != null
            ? [
                [
                  { text: 'Zulässige Dachflächenlast', style: 'tableHeader' },
                  `${formatNumber(surface.roofCapacity)} kN/m^2`,
                  { text: '', style: 'tableHeader' },
                  '',
                ],
              ]
            : []),
        ],
      },
      layout: 'lightHorizontalLines',
    },
    {
      table: {
        widths: ['*', '*'],
        body: [
          [
            { text: 'Bodenschneelast s_k', style: 'tableHeader' },
            `${formatNumber(result.auto.groundSnowLoad)} kN/m^2${
              surface.manual.groundSnowLoad != null && surface.overrides.groundSnowLoad
                ? ` (manuell: ${formatNumber(surface.manual.groundSnowLoad)} kN/m^2)`
                : ''
            }`,
          ],
          [
            { text: 'Dachschneelast s_i', style: 'tableHeader' },
            `${formatNumber(result.auto.roofSnowLoad)} kN/m^2${
              surface.manual.roofSnowLoad != null && surface.overrides.roofSnowLoad
                ? ` (manuell: ${formatNumber(surface.manual.roofSnowLoad)} kN/m^2)`
                : ''
            }`,
          ],
          [
            { text: 'Linienlast F_s', style: 'tableHeader' },
            `${formatNumber(result.auto.lineLoadPerMeter)} kN/m${
              surface.manual.lineLoad != null && surface.overrides.lineLoad
                ? ` (manuell: ${formatNumber(surface.manual.lineLoad)} kN/m)`
                : ''
            }`,
          ],
          [
            { text: 'Linienlast je Reihe', style: 'tableHeader' },
            `${formatNumber(result.auto.lineLoadPerMeter / surface.guardRows)} kN/m`,
          ],
          [
            { text: 'Max. Halterabstand', style: 'tableHeader' },
            `${formatNumber(result.auto.recommendedHolderSpacing)} m${
              surface.manual.holderSpacing != null && surface.overrides.holderSpacing
                ? ` (manuell: ${formatNumber(surface.manual.holderSpacing)} m)`
                : ''
            }`,
          ],
          [
            { text: 'Gesamtlinienlast', style: 'tableHeader' },
            `${formatNumber(result.auto.lineLoadPerMeter * surface.surfaceWidth)} kN`,
          ],
        ],
      },
      layout: 'lightHorizontalLines',
      margin: [0, 8, 0, 0],
    },
    {
      text: 'Herleitung Halterabstand',
      style: 'sectionHeader',
    },
    {
      text: [
        'Die Bemessung des Halterabstands erfolgt iterativ basierend auf der charakteristischen Bodenschneelast, der Dachgeometrie und der Tragfähigkeit der Systemkomponenten gemäß DIN EN 1991-1-3/NA.',
      ],
      margin: [0, 0, 0, 8],
      fontSize: 9,
    },
    {
      ol: [
        {
          text: [
            { text: 'Dachschneelast s_i: ', bold: true },
            {
              text: `s_i = s_k * mu * C_e * C_t * psi = ${formatNumber(result.auto.groundSnowLoad)} * ${formatNumber(result.derivation.roofSnowLoad.shapeCoefficient)} * ${formatNumber(result.derivation.roofSnowLoad.exposureCoefficient)} * ${formatNumber(result.derivation.roofSnowLoad.thermalCoefficient)} * ${formatNumber(result.derivation.roofSnowLoad.additionalFactor)} = `,
            },
            { text: `${formatNumber(result.auto.roofSnowLoad)} kN/m^2`, bold: true },
          ],
          margin: [0, 2, 0, 4],
        },
        {
          text: [
            { text: 'Linienlast F_s: ', bold: true },
            {
              text: `F_s = s_i * b * sin(alpha) = ${formatNumber(result.auto.roofSnowLoad)} * ${formatNumber(result.derivation.lineLoad.guardDistance)} * sin(${formatNumber(result.derivation.lineLoad.slopeDeg)} deg) = `,
            },
            { text: `${formatNumber(result.auto.lineLoadPerMeter)} kN/m`, bold: true },
          ],
          margin: [0, 2, 0, 4],
        },
        {
          text: [
            { text: 'Halterabstand a: ', bold: true },
            {
              text: `a = R_d / (F_s / n) = ${formatNumber(result.derivation.holderSpacing.holderCapacity)} kN / (${formatNumber(result.auto.lineLoadPerMeter)} kN/m / ${result.derivation.holderSpacing.guardRows}) = `,
            },
            { text: `${formatNumber(result.auto.recommendedHolderSpacing)} m`, bold: true },
          ],
          margin: [0, 2, 0, 4],
        },
      ],
      margin: [0, 0, 0, 12],
    },
    // Fail-Safe Betrachtung nur anzeigen, wenn Dachlastreserve hinterlegt ist
    ...(result.failSafe.roofCapacity != null
      ? [
          {
            text: 'Fail-Safe Betrachtung: Schneefang vs. Dachtragwerk',
            style: 'sectionHeader',
          },
          {
            table: {
              widths: ['*', '*'],
              body: [
                [
                  { text: 'Zulässige Dachflächenlast', style: 'tableHeader' },
                  `${formatNumber(result.failSafe.roofCapacity)} kN/m^2`,
                ],
                [
                  { text: 'Reserve gegenüber aktueller Schneelast', style: 'tableHeader' },
                  result.failSafe.capacityMargin != null
                    ? `${formatNumber(result.failSafe.capacityMargin)} kN/m^2`
                    : '–',
                ],
                [
                  { text: 'Verhältnis Kapazität / aktueller Schneelast', style: 'tableHeader' },
                  result.failSafe.capacityRatio != null ? `${formatNumber(result.failSafe.capacityRatio)}` : '–',
                ],
                [
                  { text: 'Linienlast bei Dachkapazität', style: 'tableHeader' },
                  result.failSafe.lineLoadAtCapacity != null
                    ? `${formatNumber(result.failSafe.lineLoadAtCapacity)} kN/m`
                    : '–',
                ],
                [
                  { text: 'Grenze je Schneefangreihe', style: 'tableHeader' },
                  result.failSafe.holderLimitPerRow != null
                    ? `${formatNumber(result.failSafe.holderLimitPerRow)} kN/m`
                    : '–',
                ],
                [
                  { text: 'Abstand bei dem Halter versagt (Faillimit)', style: 'tableHeader' },
                  result.failSafe.spacingAtCapacity != null
                    ? `${formatNumber(result.failSafe.spacingAtCapacity)} m`
                    : '–',
                ],
              ],
            },
            layout: 'lightHorizontalLines',
            margin: [0, 0, 0, 12],
          },
        ]
      : []),
    manualNotes.length > 0
      ? {
          text: `Manuelle Übersteuerungen: ${manualNotes.join(', ')}`,
          style: 'footnote',
          margin: [0, 8, 0, 4],
        }
      : { text: '', margin: [0, 0, 0, 0] },
    entry.result.warnings.length
      ? {
          text: 'Hinweise und Warnungen:',
          style: 'sectionHeader',
          margin: [0, 8, 0, 4],
        }
      : { text: '', margin: [0, 0, 0, 0] },
    entry.result.warnings.length
      ? {
          ul: entry.result.warnings,
          margin: [0, 0, 0, 12],
        }
      : { text: '', margin: [0, 0, 0, 0] },
    surface.notes && surface.notes.trim() !== ''
      ? {
          text: `Anmerkungen zur Dachfläche: ${surface.notes}`,
          style: 'footnote',
          margin: [0, 8, 0, 0],
        }
      : { text: '', margin: [0, 0, 0, 0] },
  ];
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat('de-DE', { maximumFractionDigits: 3 }).format(value);
}

function formatDate(value: string): string {
  try {
    return new Intl.DateTimeFormat('de-DE', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  } catch {
    return value;
  }
}


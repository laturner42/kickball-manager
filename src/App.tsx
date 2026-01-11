import '@mantine/core/styles.css';
import { Box, Button, FileButton, Flex, NumberInput, Textarea } from '@mantine/core';
import './App.css';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const drawBox = (context: CanvasRenderingContext2D, text: string, x: number, y: number, boxSize: number, fontSize: number, checkBoxes?: string[]) => {
  const boxWidth = boxSize * 7;
  context.lineWidth = 2;
  context.strokeStyle = '#000';
  context.fillStyle = 'rgba(255,255,255,0.6)';
  context.fillRect(x, y, boxWidth, boxSize);
  context.strokeRect(x, y, boxWidth, boxSize);
  context.fillStyle = '#000';
  context.fillText(text, x + boxSize * 0.3, y + (fontSize));
  checkBoxes?.map((box, i) => {
    const boxX = x + (boxWidth) + (boxSize * i);
    context.fillStyle = '#fff';
    context.fillRect(
      boxX,
      y,
      boxSize,
      boxSize,
    );
    context.strokeRect(
      boxX,
      y,
      boxSize,
      boxSize,
    );
    context.fillStyle = '#000';
    context.fillText(box, boxX, y + (boxSize * 0.75));
  })
}

const drawPosition = (ctx: CanvasRenderingContext2D, x: number, y: number, boxSize: number, fontSize: number, position: string, numPosition: number) => {
  drawBox(ctx, position, x, y, boxSize, fontSize);
  for (let i=1; i<=numPosition; i++) {
    drawBox(ctx, '', x, y + (boxSize * i), boxSize, fontSize);
  }
}

const drawPlate = (ctx: CanvasRenderingContext2D, x: number, y: number, plateWidth: number, baseNum: 1 | 2 | 3 | 'home') => {
  ctx.save();
  ctx.beginPath();
  ctx.translate(x, y + (baseNum === 'home' ? plateWidth * 0.15 : 0));
  ctx.rotate(45 * (Math.PI / 180));
  ctx.rect(-plateWidth/2, -plateWidth/2, plateWidth, plateWidth);
  ctx.fillStyle = "#fff";
  ctx.fill();

  if (baseNum === 'home') {
    const frontOfBox = Math.sqrt((2 * (plateWidth * plateWidth)));
    ctx.rotate(-45 * (Math.PI / 180));
    ctx.rect(-frontOfBox/2, -frontOfBox/2, frontOfBox, frontOfBox / 2);
    ctx.fill();
  }

  ctx.restore();
}

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [members, setMembers] = useState<string[]>([]);
  const [numPerPosition, setNumPerPosition] = useState(3);
  const [file, setFile] = useState<File | null>(null);
  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement>();

  const calcSize = useCallback(() => {
    const pageHeight = pageRef.current?.clientHeight ?? 0;
    let canvasWidth = boxRef.current?.clientWidth ?? 800;
    let canvasHeight = canvasWidth * (8.5/11);
  
    if (canvasHeight > pageHeight) {
      canvasHeight = pageHeight;
      canvasWidth = canvasHeight * (11/8.5);
    }
    canvasWidth = Math.floor(canvasWidth) * 2;
    canvasHeight = Math.floor(canvasHeight) * 2;
    return {canvasWidth, canvasHeight, fontSize: Math.round(canvasHeight * 0.02), padding: Math.round(canvasHeight * 0.03)};
  }, []);

  const {canvasWidth, canvasHeight, fontSize, padding} = calcSize();
  const imageWidth = canvasWidth * 0.2;

  useEffect(() => {
    if (file) {
      var image = new Image;
      image.onload = function() {
        console.log('loaded', image, 'from', file);
        setUploadedImage(image);
      }
      image.src = URL.createObjectURL(file);
      image.width = imageWidth;
      return () => URL.revokeObjectURL(image.src);
    }
  }, [file]);

  /** MAIN DRAWING LOOP */
  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return;

    ctx.font = `${fontSize}px Arial`
    ctx.fillStyle = '#fff';
    ctx.lineWidth = 2;

    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    if (uploadedImage) {
      console.log('Drawing image', uploadedImage);
      ctx.drawImage(uploadedImage, canvasWidth - imageWidth - padding, padding, imageWidth, imageWidth);
    }

    const boxSize = Math.round(fontSize * 1.4);

    const homePlateX = canvasWidth / 2;
    const homePlateY = canvasHeight * 0.9;

    const inFieldDepth = canvasWidth * 0.4;
    const basePathSqrt = Math.sqrt((inFieldDepth * inFieldDepth) / 2);

    ctx.fillStyle = "#DEB887";
    ctx.strokeStyle = "#DEB887";
    ctx.beginPath();
    ctx.arc(homePlateX, homePlateY, inFieldDepth, 1.25 * Math.PI, 1.75 * Math.PI);
    ctx.fill()
    ctx.beginPath();
    ctx.moveTo(homePlateX - basePathSqrt, homePlateY - basePathSqrt);
    ctx.lineTo(homePlateX + basePathSqrt, homePlateY - basePathSqrt)
    ctx.lineTo(homePlateX, homePlateY)
    ctx.fill();
    
    const plateWidth = padding * 1.8;
    const distToBase = basePathSqrt * 0.6;
    const distToBaseEdge = basePathSqrt * 0.6 - plateWidth / 2;

    ctx.beginPath();
    ctx.lineTo(homePlateX, homePlateY)
    ctx.moveTo(homePlateX - distToBaseEdge, homePlateY - distToBaseEdge);
    ctx.lineTo(homePlateX, homePlateY - distToBaseEdge * 2)
    ctx.lineTo(homePlateX + distToBaseEdge, homePlateY - distToBaseEdge)
    ctx.lineTo(homePlateX, homePlateY)
    ctx.fillStyle = '#fff';
    ctx.fill();

    ctx.fillStyle = "#DEB887";
    ctx.beginPath();
    ctx.arc(homePlateX, homePlateY, canvasWidth * 0.05, 0, 2 * Math.PI);
    ctx.fill()

    ctx.beginPath();
    ctx.arc(homePlateX - distToBaseEdge * 1.11, homePlateY - distToBaseEdge * 1.11, plateWidth * 2.25, Math.PI * (5/4), Math.PI * 1/4);
    ctx.fill()
    ctx.beginPath();
    ctx.arc(homePlateX + distToBaseEdge * 1.11, homePlateY - distToBaseEdge * 1.11, plateWidth * 2.25, Math.PI * (3/4), Math.PI * (7/4));
    ctx.fill()
    ctx.beginPath();
    ctx.arc(homePlateX, homePlateY - distToBaseEdge * 2, plateWidth * 2.25, 0, Math.PI * 2);
    ctx.fill()
    ctx.save();
    drawPlate(ctx, homePlateX - distToBase + plateWidth/2.5, homePlateY - distToBase - plateWidth/2.5, plateWidth, 3);
    drawPlate(ctx, homePlateX + distToBase - plateWidth/2.5, homePlateY - distToBase - plateWidth/2.5, plateWidth, 1);
    drawPlate(ctx, homePlateX, homePlateY - (distToBase * 2), plateWidth, 2);
    ctx.save();

    ctx.strokeStyle = "#DEB887";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(homePlateX - canvasWidth, homePlateY - canvasWidth);
    ctx.lineTo(homePlateX, homePlateY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(homePlateX + canvasWidth, homePlateY - canvasWidth);
    ctx.lineTo(homePlateX, homePlateY);
    ctx.stroke();
    ctx.save();

    drawPlate(ctx, homePlateX, homePlateY, plateWidth * 0.8, 'home');

    const sittingPer = members.length - 11;

    ctx.font = `bold ${fontSize}px Arial`
    drawPosition(ctx, padding, padding, boxSize, fontSize, "Sitting (1st)", sittingPer);
    drawPosition(ctx, padding, padding + (boxSize * (2 + sittingPer)), boxSize, fontSize, "Sitting (2nd)", sittingPer);
    drawPosition(ctx, padding, padding + (boxSize * (4 + (sittingPer * 2))), boxSize, fontSize, "Sitting (3rd)", sittingPer);
    drawPosition(ctx, padding, padding + (boxSize * (6 + (sittingPer * 3))), boxSize, fontSize, "Sitting (4th)", sittingPer);
    drawPosition(ctx, canvasWidth * 0.20, canvasHeight * 0.78, boxSize, fontSize, "Sitting (5th)", sittingPer);

    // if (sittingPer > 0) {
    //   ctx.font = `bold ${fontSize}px Arial`
    //   const innings = ['1st', '2nd', '3rd', '4th', '5th'];
    //   let memberY = padding;
    //   for (let i=0; i<5; i++) {
    //     drawBox(ctx, `Sitting (${innings.shift()})`, padding, memberY, boxSize, fontSize);
    //     for (let j=0; j<sittingPer; j++) {
    //       memberY += boxSize;
    //       drawBox(ctx, '', padding, memberY, boxSize, fontSize);
    //     }
    //     memberY += boxSize * 2;
    //   }
    // }

    ctx.font = `bold ${fontSize}px Arial`
    drawBox(ctx, "Kicking Order", canvasWidth - padding - (boxSize * 7), canvasHeight - padding - ((members.length + 1) * boxSize), boxSize, fontSize);
    ctx.font = `${fontSize}px Arial`
    for (let i=1; i<=members.length; i++) {
      drawBox(ctx, '', canvasWidth - padding - (boxSize * 7), canvasHeight - padding - (boxSize * i), boxSize, fontSize);
    }

    ctx.font = `bold ${fontSize}px Arial`
    drawPosition(ctx, canvasWidth * 0.56, canvasHeight * 0.81, boxSize, fontSize, "Catcher", numPerPosition);
    drawPosition(ctx, canvasWidth * 0.425, canvasHeight * 0.58, boxSize, fontSize, "Pitcher", numPerPosition);
    drawPosition(ctx, canvasWidth * 0.22, canvasHeight * 0.2, boxSize, fontSize, "Left Field", numPerPosition);
    drawPosition(ctx, canvasWidth * 0.3, canvasHeight * 0.02, boxSize, fontSize, "Left Center", numPerPosition);
    drawPosition(ctx, canvasWidth * 0.54, canvasHeight * 0.02, boxSize, fontSize, "Right Center", numPerPosition);
    drawPosition(ctx, canvasWidth * 0.64, canvasHeight * 0.2, boxSize, fontSize, "Right Field", numPerPosition);
    drawPosition(ctx, canvasWidth * 0.63, canvasHeight * 0.58, boxSize, fontSize, "First Base", numPerPosition);
    drawPosition(ctx, canvasWidth * 0.22, canvasHeight * 0.58, boxSize, fontSize, "Third Base", numPerPosition);
    drawPosition(ctx, canvasWidth * 0.24, canvasHeight * 0.39, boxSize, fontSize, "Charger/Short", numPerPosition);
    drawPosition(ctx, canvasWidth * 0.425, canvasHeight * 0.23, boxSize, fontSize, "Short/Rover", numPerPosition);
    drawPosition(ctx, canvasWidth * 0.6, canvasHeight * 0.39, boxSize, fontSize, "Second", numPerPosition);

  }, [members, numPerPosition, uploadedImage]);

  return (
    <div className="App">
      <Flex direction="row" gap="xl" justify="space-between" ref={pageRef} style={{ height: '100%' }}>
        <Flex direction="column" gap="lg">
          <Textarea
            label={`Team Members (${members.length})`}
            onChange={(e) => setMembers(e.currentTarget.value.replaceAll(',', '\n').split('\n'))}
            minRows={20}
            autosize
          />
          <NumberInput
            label="Name boxes per position"
            value={numPerPosition}
            onChange={(v) => setNumPerPosition(v as number)}
            min={1}
            max={5}
          />
          <FileButton onChange={setFile} accept="image/png,image/jpeg">
            {
              (props) => <Button {...props}>
                Upload Team Logo
              </Button>
            }
          </FileButton>
          <Button
            onClick={() => {
              const win = window.open();
              win?.document.open();
              win?.document.write(`<div><img src="${canvasRef.current?.toDataURL()}" height="100%" /></div>`);
              win?.document.close();
              setTimeout(() => {
                win?.print();
                win?.close();
              }, 10);
            }}
          >
            Print
          </Button>
        </Flex>
        <Flex ref={boxRef} justify="flex-end" style={{ width: '100%' }}>
          <canvas ref={canvasRef}
            width= {canvasWidth}
            height= {canvasHeight}
            style={{
              width: canvasWidth / 2,
              height: canvasHeight / 2,
              borderWidth: 1,
              borderColor: 'black',
              borderStyle: 'solid'
            }} />
        </Flex>
      </Flex>
    </div>
  );
}

export default App;

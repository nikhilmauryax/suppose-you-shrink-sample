import glob,subprocess,sys,math
fs=sorted(glob.glob('stills/f*.jpg'))
if len(sys.argv)>1: fs=[f'stills/f{int(a):04d}.jpg' for a in sys.argv[1:]]
args=['ffmpeg','-v','error','-y']
for f in fs: args+=['-i',f]
n=len(fs);cols=2 if n>1 else 1
lay='|'.join(f'{(i%cols)*640}_{(i//cols)*360}' for i in range(n))
filt=''.join(f'[{i}]scale=640:360[s{i}];' for i in range(n))+''.join(f'[s{i}]' for i in range(n))+f'xstack=inputs={n}:layout={lay}:fill=black'
if n==1: filt='[0]scale=640:360'
subprocess.run(args+['-filter_complex',filt,'-frames:v','1','stills/sheet.jpg'],check=True)

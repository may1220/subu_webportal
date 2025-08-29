import { Box, Typography } from "@mui/material";
import React from "react";
import { useThemeSetting } from "../../features";
import { useNoti } from "../../providers";
import imageCompression from 'browser-image-compression';
import { ResizableImageUploader } from "./ResizableImageUploader";

const ImageUploader = ({ name, setValue, label, iniImg }) => {
    const [imgUrl, setImgUrl] = React.useState(null);
    const { mode } = useThemeSetting();
    const { showNoti } = useNoti();

    const handleOnChange = async (val) => {
        const maxSizeInBytes = 5 * 1024 * 1024; // 5MB
        const options = {
            maxSizeMB: 1,
            maxWidthOrHeight: 1024,
            useWebWorker: true,
          }
        const compressImage =  await imageCompression(val, options);

        if (compressImage.size > maxSizeInBytes) {
            showNoti('File size exceeds the limit (5MB)', 'error');
        } else {
            setImgUrl(URL.createObjectURL(compressImage));
            setValue(name, compressImage);
        }
    }

    React.useEffect(() => {
        setImgUrl(iniImg);
  }, [iniImg]);

  const handleDelete = () => {
    setValue(name, null);
  };

    return (
        <>
            <Typography variant="caption">{label}</Typography>
            <Box key={name} sx={{
                display: 'flex',
                background: mode === 'dark' ? '#484b51' : '#e6e6e6',
                maxWidth: 'fit-content',
                maxHeight: 'fit-content',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                {!imgUrl && (
                <ResizableImageUploader acpect={name === 'banner_image_path' ? (2 / 1) : (1 / 1)} height={150} url={imgUrl} onChange={val => handleOnChange(val)} handleDelete={handleDelete}/> 
                )}
                {imgUrl && (
                     <ResizableImageUploader acpect={name === 'banner_image_path' ? (2 / 1) : (1 / 1)} height={150} url={imgUrl} onChange={val => handleOnChange(val)} handleDelete={handleDelete}/> 
                )}
            </Box>
        </>
    )
};

export default ImageUploader;
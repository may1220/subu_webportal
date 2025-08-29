import { Box } from "@mui/system";
import React, { useEffect } from "react";
import { Typography, Button, IconButton } from "@mui/material";
import { useParams } from "react-router-dom";
import { useState } from "react";
import FileUploadIcon from '@mui/icons-material/FileUpload';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DownloadIcon from '@mui/icons-material/Download';
import Lightbox from 'react-image-lightbox';
import './image-viewer-style.css';
import ImageResizerDialog from "../../components/Inputs/ResizableImageUploader/ImageResizerDialog";
import imageCompression from 'browser-image-compression';
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useSettlement, useUser } from "../../features";
/**
 * ## Settlement Detail
 * @param {String} loanId 
 * @returns 
 */

const schema = yup.object().shape({
    photos: yup.array().of(yup.mixed().required()).notRequired(),
  });

const ImageCarouel = (props) => {

    const { hasPermission } = useUser();
    const { settlement_id } = useParams();
    const { uploadOrderImage, deleteOrderImage, downloadOrderImage } = useSettlement();

    const imageRef = React.useRef(null);

    const [images, setImages] = useState([]);
    const [resizer, setResizer] = useState({ open: false, file: null });
    const [currentIndex, setCurrentIndex] = useState(0);

    const {
        setError,
        clearErrors,
        setValue,
      } = useForm({
        resolver: yupResolver(schema),
      });

    const handleCloseResizer = () => {
        setResizer(prev => ({ ...prev, open: false }));
      };

    const handleOnCropped = (v) => {
        if (v && v.file) {
          handleImageChange(v);
        }
    };
    const maxSizeInBytes = 1 * 1024 * 1024; // 1MB
    const handleImageChange = async (v) => {
        try {
          const { url, file } = v;
          clearErrors('photos');
    
          const options = {
            maxSizeMB: 1,
            maxWidthOrHeight: 512,
            useWebWorker: true,
          };
    
          const compressedImage = await imageCompression(file, options);
          if (compressedImage && compressedImage.size > maxSizeInBytes) {
            setError('photos', { message: 'File size exceeds the limit (1MB)' });
          } else if (!url && !compressedImage) {
            setError('photos', { message: 'Please select your image again.' });
          } else {
            const formData = new FormData();
            formData.append("file", compressedImage);
            
            await uploadOrderImage(formData, settlement_id);
            props.onActionChange();
    
            if (url) {
                setImages(prevImages => [...prevImages, url]);
            }
          }
        } catch (err) {
          console.error("Image compression failed:", err);
        }
      };

    const handleDelete = async (index) => {
        const image = images.filter((_, i) => i == index);
        const img = image[0];
        await deleteOrderImage(img, settlement_id);
        props.onActionChange();
        const newImages = images.filter((_, i) => i !== index);
        setImages(newImages);
        if (currentIndex >= newImages.length && currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
        }
    };

    async function downloadOrderImageAsBlob(img) {
        try {
            const buffer = await downloadOrderImage(img);
            // Convert Buffer to Uint8Array
            const uint8Array = new Uint8Array(buffer);
    
            // Create Blob from Uint8Array
            const blob = new Blob([uint8Array], { type: 'image/png' });
    
            return blob;
        } catch (error) {
            console.error('Error downloading or converting image:', error);
        }
    }
    const handleDownload = async (index) => {
        const image = images.filter((_, i) => i == index);
        const img = image[0];
        await downloadOrderImageAsBlob(img)
        .then(blob => {
            if (!blob) {
                throw new Error('Blob is undefined or null');
            }
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a'); 
            link.href = url;
            link.download = `image-${index + 1}.jpg`; 
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        })
        .catch(err => console.error("Failed to download image", err));
        props.onActionChange();
    };

    const nextImage = () => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    };

    const prevImage = () => {
        setCurrentIndex((prevIndex) => (prevIndex - 1 + images.length) % images.length);
    };

    const openImageUpload = () => {
        if (imageRef?.current) {
            imageRef.current.click();
        }
    }

    const [isOpen, setIsOpen] = useState(false);
    const [photoIndex, setPhotoIndex] = useState(0);

    const openLightbox = (index) => {
        setPhotoIndex(index);
        // setIsOpen(true);
        setIsOpen(hasPermission('viewImagePreviewUnderOrder') ? true : false);
    };

    
    useEffect(() => {
        setImages(props.order_image ?? []);
    }, [props.order_image]);


    return (
        <>
            {/* image carousel */}
            <Box sx={{
                width: '20%', p: '5px',
                borderRadius: '6px', border: '1px solid rgba(0, 0, 0, 0.12)',
                display: 'flex', flexDirection: 'column', alignItems: 'center'
            }}>
                <Box display="flex" flexDirection="row" alignItems="center" pt={2}>

                    <IconButton
                        variant="contained"
                        color="primary"
                        size="small"
                        onClick={prevImage}
                        disabled={images.length <= 1}
                    >
                        <ArrowBackIosIcon />
                    </IconButton>
                    <Box position="relative" width={108} height={140} border={1} borderColor="grey.300" overflow="hidden">


                        {images.length > 0 ? (
                            <img
                                src={images[currentIndex]}
                                alt={`image-${currentIndex}`}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'pointer' }}
                                onClick={() => openLightbox(currentIndex)}
                            />
                        ) : (
                            <Box display="flex" alignItems="center" justifyContent="center" height="100%" color="grey.500">
                                <Typography>No images</Typography>
                            </Box>
                        )}
                        {images.length > 0 && hasPermission('downloadPhotoUnderOrder') && hasPermission('deletePhotoUnderOrder') && (
                            <>
                                <IconButton
                                    size="small"
                                    style={{ position: 'absolute', top: 5, right: 45, backgroundColor: 'rgba(236, 236, 236, 0.5)', color: 'rgb(102, 102, 102)' }}
                                    onClick={() => handleDownload(currentIndex)}
                                    // disabled={!hasPermission('downloadPhotoUnderOrder')}
                                >
                                    <DownloadIcon />
                                </IconButton>
                                <IconButton
                                    size="small"
                                    style={{ position: 'absolute', top: 5, right: 5, backgroundColor: 'rgba(236, 236, 236, 0.5)', color: 'rgba(255, 0, 0, 0.7)' }}
                                    onClick={() => handleDelete(currentIndex)}
                                    // disabled={!hasPermission('deletePhotoUnderOrder')}
                                >
                                    <DeleteOutlineIcon />
                                </IconButton>
                            </>
                        )}

                    </Box>

                    <IconButton
                        variant="contained"
                        color="primary"
                        size="small"
                        onClick={nextImage}
                        disabled={images.length <= 1}
                    >
                        <ArrowForwardIosIcon />
                    </IconButton>
                </Box>

                <Box sx={{ width: '100%', display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' }}>
                    <Typography variant="body2" color="textSecondary" mt={1}>
                    </Typography>
                    <input
                        type="file"
                        multiple
                        accept="image/*"
                        style={{ display: 'none' }}
                        ref={imageRef}
                        onChange={(e) => {
                            // onChange(e);
                            const files = e.target.files;
                            if (files && files.length > 0) {
                              const file = files[0];
                              setValue("photos", [file]);
                              setResizer({ file, open: true });
                            }
                        }}
                    />
                    <label>
                        <Button
                            variant="text"
                            size="small"
                            color="primary"
                            onClick={openImageUpload}
                            disabled={props.limit &&(images.length >= props.limit) || !hasPermission('uploadPhotoUnderOrder')}
                        >
                            <FileUploadIcon /> <Typography variant="body1">Add New Image</Typography>
                        </Button>
                    </label>
                    <Typography variant="body2" color="textSecondary" mt={1}>
                        {
                            props.limit ? images.length + "/" + props.limit : images.length
                        }
                    </Typography>
                </Box>
                {isOpen && (
                    <Lightbox
                        mainSrc={images[photoIndex]}
                        nextSrc={images[(photoIndex + 1) % images.length]}
                        prevSrc={images[(photoIndex + images.length - 1) % images.length]}
                        onCloseRequest={() => setIsOpen(false)}
                        onMovePrevRequest={() =>
                            setPhotoIndex((photoIndex + images.length - 1) % images.length)
                        }
                        onMoveNextRequest={() =>
                            setPhotoIndex((photoIndex + 1) % images.length)
                        }
                    />
                )}

                <ImageResizerDialog
                    isOpen={resizer.open}
                    file={resizer.file}
                    aspect={1 / 1.5}
                    handleClose={handleCloseResizer}
                    croppedImage={handleOnCropped}
                />        
                
            </Box>
        </>
    )
}


export default ImageCarouel;





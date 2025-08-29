import React from 'react'
import { useState } from 'react'
import ImageSlot from './ImageSlot';
import { useEffect } from 'react';
import { Box, Typography } from '@mui/material';
import StyledIconButton from '../../Buttons/StyledIconButton';
import { Close } from '@mui/icons-material';

function DeleteButton(handleOnDelete) {
    return (
        <Box
        sx={{
            bgcolor: "lightgray",
            borderRadius: "50%",
            "&:hover": {
                opacity: 0.5,
            },
            width: "25px",
            height: "25px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            position: "absolute",
            top: 4,
            right: 4,
        }}
    >
        <StyledIconButton
            onClick={() => handleOnDelete()}
        >
            <Close sx={{ fontSize: "14px" }} />
        </StyledIconButton>
    </Box>
    )
;
}

function ImageGallery(images, handleDeleteImage) {
    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
            {
                images.map((item, index) => (
                    <Box key={index.toString()} sx={{ position: 'relative', borderRadius: 2, }}>
                        <img
                            style={{
                                maxHeight: 150,
                                maxWidth: 150,
                                objectFit: "cover",
                                objectPosition: "top",
                                cursor: 'pointer',
                                borderRadius: '10px',
                            }}
                            loading="lazy"
                            alt="Product Image"
                            src={item} />
                        {DeleteButton(() => handleDeleteImage(index))}
                    </Box>
                ))
            }
        </Box>
    )
}

function ImageGalleryUploader(props) {

    const [images, setImages] = useState([]);

    useEffect(() => {
        setImages(props.imgs)
    }, [props.imgs])

    return (
        <Box sx={{ width: '100%', margin: 2 }}>
            {
                images.length > 0 ?
                    ImageGallery(images, props.handleOnDelete)
                    :
                    <ImageSlot handleAddNew={(e) => props.handleAddNew(e)} />
            }
            {
                props.errormessage && (
                    <Typography  sx={{ color: '#FF0000' }}>{props.errormessage}</Typography>
                )
            }
        </Box>
    )
}

export default ImageGalleryUploader
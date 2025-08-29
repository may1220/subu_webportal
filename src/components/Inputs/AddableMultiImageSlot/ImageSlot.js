import { Box, Typography } from '@mui/material'
import React from 'react'
import { useThemeSetting } from '../../../features';
import { CloudUploadOutlined } from '@mui/icons-material';

function ImageSlot(props) {
    const { mode: theme } = useThemeSetting();

    return (
        <Box
            component={"label"}
            sx={{
                height: 150,
                // width: 120,
                border: 1,
                borderStyle: "dashed",
                borderRadius: "5px",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "column",
                cursor: "pointer",
                color: "#A7A7A7",
                backgroundColor: theme === "dark" ? "#57575788" : "#F2F2F2",
                "&:hover": {
                    backgroundColor: theme === "dark" ? "#575757" : "#F2F2F288",
                },
            }}
        >
            <input
                type="file"
                id="relatedProducts"
                accept=".jpg,.png,.jpeg"
                style={{ display: "none" }}
                name="relatedProducts"
                onChange={(e) => props.handleAddNew(e)}
            />
            <CloudUploadOutlined fontSize="large" />
            <Typography color={"#A7A7A7"}>Add Photo</Typography>
        </Box>
    )
}

export default ImageSlot
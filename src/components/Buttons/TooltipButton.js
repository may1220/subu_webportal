import { IconButton, Tooltip } from "@mui/material";
import React from "react";

const TooltipButton = ({title="", IconComponent, onClick=null}) => {
    return (
        <Tooltip title={title}>
            <IconButton onClick={onClick ?? function(){}} >
                {
                    IconComponent && <IconComponent/>
                }
            </IconButton>
        </Tooltip>
    )
}

export default TooltipButton;
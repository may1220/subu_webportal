import { Typography } from "@mui/material";
import { Box } from "@mui/system";
import React from "react";
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const LocationIndicator = ({regionName, townshipName, villageTractName, committeeName, sx={}, typoVariant}) => {
    const names = [];
    (function() {
        regionName && names.push(regionName);
        townshipName && names.push(townshipName);
        villageTractName && names.push(villageTractName);
        committeeName && names.push(committeeName);
    })();

    return (
        <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 2, color: { palette: 'primary' }}}>
            {
                names.map((name, index) => {
                    return (
                        <React.Fragment key={`${name}-${index}`}>
                            <Typography 
                                variant={typoVariant ?? "h5"} 
                                sx={{fontFamily: (theme) => theme.typography.fontFamily, ...sx}}
                            >
                                {name}
                            </Typography>
                            { (index != names.length-1) && <ChevronRightIcon color="primary"/> }
                        </React.Fragment>
                    )
                })
            }
        </Box>
    )
}

export default LocationIndicator;
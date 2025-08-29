import React from "react";
import { useParams } from "react-router-dom";
import { Box } from '@mui/material';
import { ReadOnlyTextBox, SessionBox, SessionBoxContent } from '../../components';
import { useDonor } from "../../features";

const DonorDetail = () => {
    const { donor_id } = useParams();
    const { getDonorDetail } = useDonor();
    const donor = getDonorDetail(donor_id);

    return (
        donor && 
        <SessionBox >
            <SessionBoxContent>
                <Box sx={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', alignItems: 'center', mt: 4, mb: 0, columnGap: 2 }}>
                        <ReadOnlyTextBox label={'Name'} value={donor.name} />
                        <ReadOnlyTextBox label={'Address'} value={donor.address} />
                        <ReadOnlyTextBox label={'Code'} value={donor.code} />
                        <ReadOnlyTextBox label={'Balance'} value={donor.balance} valueType={"number"}/>
                        <ReadOnlyTextBox label={'Created By'} value={donor.created_by} />
                </Box>
                <Box sx={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', alignItems: 'center', mt: 4, mb: 0, columnGap: 2 }}>
                        <ReadOnlyTextBox label={'Created At'} value={donor.created_at} valueType={"date"}/>
                        <ReadOnlyTextBox label={'Updated At '} value={donor.updated_at} valueType={"date"}/>
                </Box>
            </SessionBoxContent>
        </SessionBox>
    )
}

export default DonorDetail;
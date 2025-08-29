import { Box } from "@mui/system";
import React, { useEffect, useState } from "react";
import { useCommittee } from "../../features";
import Dropdown from "./Dropdown";
import LocationSelector from "./LocationSelector";

/**
 * @param {Function} onCommitteeSelect
 * @param {Object} sx
 * @param {String} iniValue Initial value
 */
const CommitteeSelector = (props) => {
      const [dataSource, setDataSource] = useState([]);
      const { getCommitteeListByLocation } = useCommittee();

      useEffect(() => {
            setDataSource([]);
      }, []);

      const onLocationSelected = ({ region, township, villageTract, village }) => {
            getCommitteeListByLocation(region?.id ?? '', township?.id ?? '', villageTract?.id ?? '', village?.id ?? '').then(committees => {
                  setDataSource(committees.map(item => ({ ...item, label: item.mm_committee_name })) ?? '');
            }).catch(err => {
                  console.error(err);
            });
      }

      const onCommitteeSelect = (committee) => {
            props.onCommitteeSelect(committee);
      }

      return (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '15px', ...(props.sx ?? {}) }}>
                  <LocationSelector option={4} selectedlocation={onLocationSelected} />
                  <Dropdown dataSource={dataSource} placeholder="Select committee" selectedOption={onCommitteeSelect} iniValue={props.iniValue}
                        errMsg={props.errMsg} 
                  />
            </Box>
      )
}

export default CommitteeSelector;
import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Box, Heading, Spinner, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [text, setText] = useState(null);

  useEffect(() => {
    invoke('getSprintHealth')
      .then((result) => setText(result?.text ?? 'No sprint data returned.'))
      .catch((error) => setText(`SprintLens could not load: ${error.message}`));
  }, []);

  return (
    <Box padding="space.200">
      <Stack space="space.100">
        <Heading size="small">SprintLens — sprint health & blockers</Heading>
        {text === null ? (
          <Spinner label="Loading sprint health" />
        ) : (
          text.split('\n').map((line, index) => (
            <Text key={index}>{line || ' '}</Text>
          ))
        )}
        <Text>
          Ask Rovo or any MCP client connected to SprintLens MCP for the same
          analysis conversationally: “How healthy is the SCRUM sprint?”
        </Text>
      </Stack>
    </Box>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
